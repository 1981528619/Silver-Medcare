import React, { useCallback, useEffect, useRef, useState } from 'react';
import { apiClient } from '../../services/api';

interface ImageUploadProps {
  onAddHistory?: (type: 'image', title: string, content: string, data?: any) => void;
  initialResult?: { drugName: string; instructions: string; preview?: string };
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onAddHistory, initialResult }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(initialResult?.preview || null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ drugName: string; instructions: string } | null>(initialResult || null);
  const [animatedInstructions, setAnimatedInstructions] = useState(initialResult?.instructions || '');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<number | null>(null);

  const stopTyping = useCallback(() => {
    if (typingTimeoutRef.current !== null) {
      window.clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  }, []);

  const typeWriterEffect = useCallback(
    (fullContent: string, index = 0, speed = 20) => {
      setAnimatedInstructions(fullContent.substring(0, index));
      setIsTyping(index < fullContent.length);

      if (index < fullContent.length) {
        typingTimeoutRef.current = window.setTimeout(() => {
          typeWriterEffect(fullContent, index + 1, speed);
        }, speed);
        return;
      }

      setIsTyping(false);
      typingTimeoutRef.current = null;
    },
    [],
  );

  useEffect(() => {
    stopTyping();
    setPreview(initialResult?.preview || null);
    setResult(initialResult || null);
    setAnimatedInstructions(initialResult?.instructions || '');
    setIsTyping(false);
  }, [initialResult, stopTyping]);

  useEffect(() => () => stopTyping(), [stopTyping]);

  const handleFileChange = (file: File) => {
    stopTyping();
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setAnimatedInstructions('');
    setIsTyping(false);
    setError(null);
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) handleFileChange(file);
  };

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) handleFileChange(file);
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('请选择一张药品图片。');
      return;
    }

    const formData = new FormData();
    formData.append('image', selectedFile);

    setIsLoading(true);
    setError(null);
    stopTyping();
    setAnimatedInstructions('');
    setIsTyping(false);

    try {
      const response = await apiClient.post('/api/image/recognize', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const drugResult = {
        drugName: response.data.drugName,
        instructions: response.data.instructions,
      };

      setResult(drugResult);
      typeWriterEffect(drugResult.instructions);
      onAddHistory?.(
        'image',
        drugResult.drugName,
        `药物名称: ${drugResult.drugName}\n\n识别摘要:\n${drugResult.instructions}`,
        { imageData: { ...drugResult, preview: preview || undefined } },
      );
    } catch (uploadError: any) {
      console.error('Error uploading image:', uploadError);
      const message = uploadError?.response?.data?.error || '识别失败，请确认后端服务和识别接口配置正常。';

      setError(message);
      setResult({ drugName: '未知药物', instructions: message });
      setAnimatedInstructions(message);
      onAddHistory?.('image', '药品识别失败', message, {
        imageData: { drugName: '未知药物', instructions: message, preview: preview || undefined },
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 items-center">
      <div className="mx-auto grid h-full min-h-[calc(100dvh-170px)] w-full max-w-[1320px] grid-cols-1 gap-6 overflow-hidden xl:grid-cols-[0.98fr_1.02fr]">
        <section className="surface-card flex h-full min-h-[620px] flex-col justify-center overflow-hidden rounded-[30px] p-6 md:p-9">
          <p className="text-[13px] uppercase tracking-[0.3em] text-slate-500">Vision Analysis</p>
          <div className="mt-4">
            <h2 className="font-display text-[38px] leading-none text-slate-900 md:text-[46px]">药品图片识别</h2>
            <p className="mt-5 max-w-xl text-[16px] leading-8 text-slate-500 md:text-[17px]">
              上传药品外包装、药板或瓶身图片，系统会识别药名，并输出更精简的病症和用药事项摘要。
            </p>
          </div>

          <div
            ref={dropRef}
            className={`mt-10 rounded-[30px] border-2 p-7 text-center transition-all md:p-8 ${
              isDragging ? 'border-emerald-400 bg-emerald-50/70' : 'border-dashed border-slate-300 bg-white/65'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input type="file" accept="image/*" onChange={handleFileInputChange} className="hidden" id="file-upload" />
            <label htmlFor="file-upload" className="block cursor-pointer">
              {preview ? (
                <div className="relative mx-auto w-full max-w-lg">
                  <img src={preview} alt="药品预览" className="h-auto w-full rounded-[24px] border border-slate-200 shadow-sm" />
                  <div className="absolute inset-0 flex items-center justify-center rounded-[24px] bg-slate-950/24 text-[17px] font-medium text-white opacity-0 transition hover:opacity-100">
                    点击更换图片
                  </div>
                </div>
              ) : (
                <div className="py-8">
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[28px] bg-gradient-to-br from-emerald-100 to-amber-50 text-[34px] text-emerald-800">
                    <i className="fa fa-camera"></i>
                  </div>
                  <p className="mt-6 text-[20px] font-semibold text-slate-800">点击或拖拽图片到此处上传</p>
                  <p className="mt-3 text-[15px] leading-7 text-slate-500">
                    支持 JPG、PNG、WEBP 格式，图片清晰度越高越好。
                  </p>
                </div>
              )}
            </label>
          </div>

          <button
            onClick={handleUpload}
            className="mt-7 w-full rounded-[24px] bg-gradient-to-r from-emerald-700 to-slate-900 py-4 text-[16px] font-medium text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!selectedFile || isLoading}
          >
            {isLoading ? '识别中...' : '开始识别'}
          </button>

          {error && (
            <div className="mt-4 rounded-[20px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </section>

        <section className="surface-card flex h-full min-h-[620px] flex-col overflow-hidden rounded-[30px] p-6 md:p-9">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[13px] uppercase tracking-[0.3em] text-slate-500">Result</p>
              <h3 className="mt-4 font-display text-[34px] leading-none text-slate-900 md:text-[42px]">识别结果</h3>
            </div>
            <div className="rounded-full bg-amber-50 px-3 py-1.5 text-[13px] font-medium text-amber-800">建议人工复核</div>
          </div>

          {result ? (
            <div className="mt-8 flex flex-1 flex-col overflow-hidden">
              <div className="rounded-[24px] border border-[#eadfcb] bg-[#fffaf2] p-6">
                <p className="text-[13px] uppercase tracking-[0.24em] text-slate-500">Drug Name</p>
                <p className="mt-3 text-[28px] font-semibold text-slate-900">{result.drugName}</p>
              </div>
              <div className="mt-5 flex flex-1 flex-col overflow-hidden rounded-[24px] border border-slate-200 bg-white p-6">
                <p className="text-[13px] uppercase tracking-[0.24em] text-slate-500">Instructions</p>
                <div className="mt-4 flex-1 overflow-y-auto pr-2">
                  <p className="whitespace-pre-line text-[16px] leading-9 text-slate-700 md:text-[17px]">
                    {animatedInstructions}
                    {isTyping && <span className="ml-1 inline-block h-6 w-[2px] animate-pulse bg-slate-400 align-middle"></span>}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center overflow-hidden">
              <div className="max-w-md text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[24px] bg-slate-100 text-[30px] text-slate-500">
                  <i className="fa fa-search"></i>
                </div>
                <p className="mt-6 text-[20px] font-semibold text-slate-800">等待识别结果</p>
                <p className="mt-3 text-[16px] leading-8 text-slate-500">
                  上传清晰的药品图片后，右侧会展示药物名称。
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ImageUpload;
