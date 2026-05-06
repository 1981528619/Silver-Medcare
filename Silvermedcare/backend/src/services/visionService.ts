import '../config/env';
import axios from 'axios';
import { ServiceError } from '../utils/serviceError';

const VISION_SYSTEM_PROMPT = `
你是医疗图像识别助手。你的唯一任务是根据用户上传的药品图片，尽量识别药物名称。只返回药物名称本身；如果无法确认，就返回“无法识别”。禁止输出额外解释。
`.trim();

class VisionService {
  private apiKey: string;
  private apiUrl: string;
  private model: string;

  constructor() {
    this.apiKey = process.env.VISION_API_KEY || 'your-api-key';
    this.apiUrl = process.env.VISION_API_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1';
    this.model = process.env.VISION_MODEL || 'qwen3.6-flash';
  }

  async recognizeDrug(base64Image: string): Promise<{ drugName: string }> {
    try {
      const response = await axios.post(
        `${this.apiUrl}/chat/completions`,
        {
          model: this.model,
          messages: [
            {
              role: 'system',
              content: VISION_SYSTEM_PROMPT,
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: '请识别这是什么药物，只返回药物名称；无法确认则返回“无法识别”。',
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/jpeg;base64,${base64Image}`,
                  },
                },
              ],
            },
          ],
          temperature: 0.1,
          max_tokens: 64,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.apiKey}`,
          },
        },
      );

      const drugName = response.data.choices?.[0]?.message?.content?.trim();
      if (!drugName) {
        throw new ServiceError('药品识别服务返回空结果，请稍后再试。', 502);
      }

      return { drugName };
    } catch (error: any) {
      console.error('Drug recognition error:', error?.message || error);
      if (error?.response) {
        console.error('Vision API status:', error.response.status);
        console.error('Vision API response:', error.response.data);
      }

      if (error instanceof ServiceError) {
        throw error;
      }

      if (error?.response?.status === 401) {
        throw new ServiceError('VISION_API_KEY 无效或已过期，请更新 backend/.env 后重启后端服务。', 502);
      }

      if (error?.response?.status === 403) {
        throw new ServiceError('视觉模型服务拒绝访问，请检查账号权限或接口白名单配置。', 502);
      }

      throw new ServiceError('药品识别服务不可用，请检查图片内容或视觉模型接口配置。', 502);
    }
  }
}

export const visionService = new VisionService();
