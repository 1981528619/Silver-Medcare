import '../config/env';
import axios from 'axios';
import { ServiceError } from '../utils/serviceError';

const MEDICAL_AGENT_SYSTEM_PROMPT = `
你是专属医疗领域 AI 助手。1. 只回答医疗、医学、健康、医院流程、医学名词、生理常识、规范健康科普相关内容。2. 对任何非医疗话题直接婉拒，并引导用户回到医疗健康问题。3. 不主动闲聊，不扩展无关内容，不迎合越界请求。4. 严格遵守医疗边界：不做诊断、不做处方、不替代医生判断、不提供个体化治疗方案。5. 输出内容保持准确、克制、清晰，提醒用户必要时线下就医。
`.trim();

const DRUG_INSTRUCTIONS_SYSTEM_PROMPT = `
你是药品识别后的用药摘要助手。你的任务不是说空话，而是基于药品名称给出尽量具体、实用、可直接展示给用户的中文摘要。严格要求：
1. 只输出两行。
2. 第一行格式必须是：对应症状：...
3. 第二行格式必须是：用药事项：...
4. “对应症状”要写得更完整一些，尽量概括该药常见适应症、适用部位或感染类型，优先使用“常用于……”这类明确表达，内容要比一句短语更丰富，但仍保持一行内可读。
5. “用药事项”必须包含至少 2 个明确提醒，优先写有信息量的内容，例如：饭前/饭后、疗程别自行中断、可能影响肠胃、避免饮酒、与含金属离子的药物或补充剂间隔服用、儿童老人孕期慎用等。
6. 禁止只写“遵医嘱”“按说明书服用”“咨询医生”这类模糊句子；这些话可以作为补充，但不能成为主体。
7. 不要写第三行，不要免责声明，不要长篇解释，不要编造非常具体的剂量数字。
8. 如果药名明确，就尽量提供与该药匹配的具体信息，不要退化成通用模板；“对应症状”不要只写单一症状，要尽量覆盖常见用途。
`.trim();

const DRUG_INTERACTION_SYSTEM_PROMPT = `
你是药物联用风险判断助手。请根据两种药物名称，判断是否适合同服，并输出简洁、审慎、可读的医学科普信息。要求：
1. 优先判断是否存在明确相互作用、重复用药风险、出血风险、肝肾风险、镇静风险或其他常见联用风险。
2. 输出必须是 JSON，不要输出 markdown，不要输出额外解释。
3. JSON 格式固定为：
{"canTakeTogether": boolean, "message": string}
4. message 必须是中文，只保留核心判断与简短原因。
5. 不要在 message 末尾附加免责声明。
6. 如果信息不足，不要武断下结论，canTakeTogether 设为 true，并在 message 中简要写“信息不足，建议医生或药师确认”。
`.trim();

class MedicalModelService {
  private bailianAppId: string;
  private bailianAppUrl: string;
  private bailianApiKey: string;
  private bailianWorkspaceId?: string;

  constructor() {
    this.bailianAppId = process.env.BAILIAN_APP_ID || '';
    this.bailianAppUrl =
      process.env.BAILIAN_APP_URL ||
      (this.bailianAppId
        ? `https://dashscope.aliyuncs.com/api/v1/apps/${this.bailianAppId}/completion`
        : '');
    this.bailianApiKey =
      process.env.BAILIAN_API_KEY || process.env.VISION_API_KEY || 'your-bailian-api-key';
    this.bailianWorkspaceId = process.env.BAILIAN_WORKSPACE_ID;
  }

  private throwApiError(error: any, fallbackMessage: string): never {
    console.error('Bailian App API error:', error?.message || error);
    if (error?.response?.data) {
      console.error('Bailian App API response:', error.response.data);
    }

    if (error?.response?.status === 401) {
      throw new ServiceError('BAILIAN_API_KEY 无效或已过期，请更新 backend/.env 后重启后端服务。', 502);
    }

    if (error?.response?.status === 403) {
      throw new ServiceError('百炼应用服务拒绝访问，请检查 API Key 权限或 Workspace 配置。', 502);
    }

    throw new ServiceError(fallbackMessage, 502);
  }

  private isWeakDrugInstruction(content: string): boolean {
    const normalized = content.replace(/\s+/g, '');
    const weakPhrases = [
      '暂无明确信息',
      '信息不足',
      '无法确认',
      '遵医嘱',
      '按说明书服用',
      '咨询医生',
      '咨询药师',
      '先咨询医生或药师',
    ];

    const firstLine = content.split(/\r?\n/)[0] || '';
    const secondLine = content.split(/\r?\n/)[1] || '';

    const weakSymptom = weakPhrases.some((phrase) => firstLine.includes(phrase));
    const weakInstructionOnly =
      weakPhrases.filter((phrase) => secondLine.includes(phrase)).length > 0 &&
      secondLine.replace(/用药事项：/, '').replace(/[；;，,。、“”""：:\s]/g, '').length < 20;

    const lacksSpecificity =
      !/[饭前后餐疗程腹泻过敏饮酒间隔感染炎症咽扁桃体支气管肺鼻窦胶囊片儿童老人孕]/.test(normalized);

    return weakSymptom || weakInstructionOnly || lacksSpecificity;
  }

  private async requestBailianApp(prompt: string) {
    if (!this.bailianAppUrl) {
      throw new ServiceError('未配置百炼应用地址，请检查 BAILIAN_APP_ID 或 BAILIAN_APP_URL。', 500);
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.bailianApiKey}`,
    };

    if (this.bailianWorkspaceId) {
      headers['X-DashScope-WorkSpace'] = this.bailianWorkspaceId;
    }

    return axios.post(
      this.bailianAppUrl,
      {
        input: {
          prompt,
        },
        parameters: {},
        debug: {},
      },
      { headers },
    );
  }

  private extractBailianText(data: any): string {
    const text =
      data?.output?.text ??
      data?.output?.choices?.[0]?.message?.content ??
      data?.output?.choices?.[0]?.text ??
      data?.output?.answer ??
      '';

    return String(text).trim();
  }

  async sendMessage(message: string): Promise<string> {
    try {
      const prompt = `${MEDICAL_AGENT_SYSTEM_PROMPT}\n\n用户问题：${message}`;
      const response = await this.requestBailianApp(prompt);
      return this.extractBailianText(response.data) || '当前无法生成回复，请稍后再试。';
    } catch (error: any) {
      this.throwApiError(error, '医疗问答服务暂时不可用，请稍后再试。');
    }
  }

  async generateDrugInstructions(drugName: string): Promise<string> {
    const initialUserPrompt = `${DRUG_INSTRUCTIONS_SYSTEM_PROMPT}\n\n药物名称：${drugName}\n请直接输出两行摘要。`;
    const retryUserPrompt = `${DRUG_INSTRUCTIONS_SYSTEM_PROMPT}\n\n药物名称：${drugName}\n请把“对应症状”写得更全面，把“用药事项”写得更具体，仍然只输出两行。`;

    try {
      const firstResponse = await this.requestBailianApp(initialUserPrompt);
      const firstContent = this.extractBailianText(firstResponse.data);
      if (firstContent && !this.isWeakDrugInstruction(firstContent)) {
        return firstContent;
      }

      const retryResponse = await this.requestBailianApp(retryUserPrompt);
      const retryContent = this.extractBailianText(retryResponse.data);
      if (retryContent) {
        return retryContent;
      }

      return '对应症状：常用于细菌感染相关症状\n用药事项：一般建议饭后服用以减少胃肠不适，疗程内不要自行停药；若与其他药物同服或儿童、老人、孕期使用，先咨询医生或药师。';
    } catch (error: any) {
      this.throwApiError(error, '用药摘要服务暂时不可用，请稍后再试。');
    }
  }

  async checkDrugInteraction(
    drug1: string,
    drug2: string,
  ): Promise<{ canTakeTogether: boolean; message: string }> {
    const prompt = `${DRUG_INTERACTION_SYSTEM_PROMPT}\n\n药物一：${drug1}\n药物二：${drug2}\n请按要求仅返回 JSON。`;

    try {
      const response = await this.requestBailianApp(prompt);
      const rawContent = this.extractBailianText(response.data);
      if (!rawContent) {
        throw new ServiceError('药物联用分析服务返回空结果，请稍后再试。', 502);
      }

      const parsed = JSON.parse(rawContent) as {
        canTakeTogether?: boolean;
        message?: string;
      };

      return {
        canTakeTogether: Boolean(parsed.canTakeTogether),
        message: parsed.message?.trim() || '信息不足，建议医生或药师确认。',
      };
    } catch (error: any) {
      if (error instanceof SyntaxError) {
        throw new ServiceError('百炼应用返回的药物联用结果不是有效 JSON，请调整应用输出格式。', 502);
      }
      if (error instanceof ServiceError) {
        throw error;
      }
      this.throwApiError(error, '药物联用分析服务暂时不可用，请稍后再试。');
    }
  }
}

export const medicalModelService = new MedicalModelService();
