import React, { useEffect, useState } from 'react';
import { apiClient } from '../../services/api';

interface DrugInteractionProps {
  onAddHistory?: (type: 'interaction', title: string, content: string, data?: any) => void;
  initialResult?: { drug1: string; drug2: string; canTakeTogether: boolean; message: string };
}

const DrugInteraction: React.FC<DrugInteractionProps> = ({ onAddHistory, initialResult }) => {
  const [drug1, setDrug1] = useState(initialResult?.drug1 || '');
  const [drug2, setDrug2] = useState(initialResult?.drug2 || '');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ canTakeTogether: boolean; message: string } | null>(
    initialResult ? { canTakeTogether: initialResult.canTakeTogether, message: initialResult.message } : null,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDrug1(initialResult?.drug1 || '');
    setDrug2(initialResult?.drug2 || '');
    setResult(
      initialResult
        ? {
            canTakeTogether: initialResult.canTakeTogether,
            message: initialResult.message,
          }
        : null,
    );
    setError(null);
    setIsLoading(false);
  }, [initialResult]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!drug1.trim() || !drug2.trim()) {
      setError('请输入两种药物名称。');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await apiClient.post('/api/drug/interaction', { drug1, drug2 });

      const interactionResult = {
        canTakeTogether: response.data.canTakeTogether,
        message: response.data.message,
      };

      setResult(interactionResult);
      onAddHistory?.(
        'interaction',
        `${drug1} + ${drug2}`,
        `药物一: ${drug1}\n药物二: ${drug2}\n\n结果: ${response.data.message}`,
        { interactionData: { drug1, drug2, ...interactionResult } },
      );
    } catch (requestError: any) {
      console.error('Error checking drug interaction:', requestError);
      const message = requestError?.response?.data?.error || '查询失败，请稍后重试。';

      setError(message);
      onAddHistory?.('interaction', `${drug1} + ${drug2}`, message, {
        interactionData: { drug1, drug2, canTakeTogether: false, message },
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 items-center">
      <div className="mx-auto grid h-full min-h-[calc(100dvh-170px)] w-full max-w-[1320px] grid-cols-1 gap-6 xl:grid-cols-[0.98fr_1.02fr]">
        <section className="surface-card flex h-full min-h-[620px] flex-col justify-center rounded-[30px] p-6 md:p-9">
          <p className="text-[13px] uppercase tracking-[0.3em] text-slate-500">Interaction Check</p>
          <h2 className="mt-4 font-display text-[38px] leading-none text-slate-900 md:text-[46px]">药物联用查询</h2>
          <p className="mt-5 max-w-xl text-[16px] leading-8 text-slate-500 md:text-[17px]">
            输入两种药物名称，快速查看是否适合同时服用。
          </p>

          <form onSubmit={handleSubmit} className="mt-10 space-y-6">
            <div className="rounded-[26px] border border-slate-200 bg-white/78 p-5">
              <label htmlFor="drug1" className="mb-3 block text-[13px] uppercase tracking-[0.24em] text-slate-500">
                Drug One
              </label>
              <input
                type="text"
                id="drug1"
                value={drug1}
                onChange={(event) => setDrug1(event.target.value)}
                className="w-full bg-transparent text-[18px] text-slate-800 outline-none placeholder:text-slate-400"
                placeholder="请输入第一种药物名称"
              />
            </div>

            <div className="rounded-[26px] border border-slate-200 bg-white/78 p-5">
              <label htmlFor="drug2" className="mb-3 block text-[13px] uppercase tracking-[0.24em] text-slate-500">
                Drug Two
              </label>
              <input
                type="text"
                id="drug2"
                value={drug2}
                onChange={(event) => setDrug2(event.target.value)}
                className="w-full bg-transparent text-[18px] text-slate-800 outline-none placeholder:text-slate-400"
                placeholder="请输入第二种药物名称"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-[24px] bg-gradient-to-r from-slate-900 to-emerald-800 py-4 text-[16px] font-medium text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={isLoading}
            >
              {isLoading ? '查询中...' : '查询相互作用'}
            </button>
          </form>

          {error && (
            <div className="mt-5 rounded-[20px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </section>

        <section className="surface-card flex h-full min-h-[620px] flex-col rounded-[30px] p-6 md:p-9">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[13px] uppercase tracking-[0.3em] text-slate-500">Assessment</p>
              <h3 className="mt-4 font-display text-[34px] leading-none text-slate-900 md:text-[42px]">联用评估</h3>
            </div>
            <div className="rounded-full bg-slate-100 px-3 py-1.5 text-[13px] font-medium text-slate-700">风险提示</div>
          </div>

          {result ? (
            <div className="mt-8 flex flex-1">
              <div
                className={`flex w-full flex-1 flex-col rounded-[28px] border p-7 ${
                  result.canTakeTogether
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/70 text-2xl">
                    <i className={`fa ${result.canTakeTogether ? 'fa-check-circle-o' : 'fa-exclamation-triangle'}`}></i>
                  </div>
                  <div>
                    <p className="text-[13px] uppercase tracking-[0.24em] opacity-70">Result</p>
                    <p className="mt-1 text-[24px] font-semibold md:text-[28px]">
                      {result.canTakeTogether ? '未发现明显相互作用' : '检测到潜在联用风险'}
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex-1 overflow-y-auto pr-2">
                  <p className="whitespace-pre-line text-[16px] leading-9 md:text-[17px]">{result.message}</p>
                </div>
                <p className="mt-5 text-[12px] leading-6 opacity-70">结果仅供医学科普参考</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center">
              <div className="max-w-md text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[24px] bg-slate-100 text-[30px] text-slate-500">
                  <i className="fa fa-shield"></i>
                </div>
                <p className="mt-6 text-[20px] font-semibold text-slate-800">等待查询结果</p>
                <p className="mt-3 text-[16px] leading-8 text-slate-500">
                  输入两种药物后，系统会在这里显示联用风险判断和简要说明。
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default DrugInteraction;
