import React, { useCallback, useEffect, useRef, useState } from 'react';
import { apiClient } from '../../services/api';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  isTyping?: boolean;
}

interface ChatInterfaceProps {
  onAddHistory?: (type: 'chat', title: string, content: string, data?: any) => void;
  initialMessages?: Message[];
  historyId?: string;
  autoSendMessage?: string;
  autoSendToken?: number;
}

const QUICK_QUESTIONS = ['高血压饮食建议', '慢病用药提醒', '老年人日常护理'];

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  onAddHistory,
  initialMessages,
  historyId,
  autoSendMessage,
  autoSendToken,
}) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages || []);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const conversationIdRef = useRef<string>(historyId || `chat-${Date.now()}`);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    setMessages(initialMessages || []);
    conversationIdRef.current = historyId || `chat-${Date.now()}`;
  }, [historyId, initialMessages]);

  const typeWriterEffect = useCallback((fullContent: string, index = 0, speed = 20) => {
    setMessages((previous) =>
      previous.map((message, currentIndex) =>
        currentIndex === previous.length - 1 && message.role === 'assistant'
          ? { ...message, content: fullContent.substring(0, index), isTyping: index < fullContent.length }
          : message,
      ),
    );

    if (index < fullContent.length) {
      setTimeout(() => typeWriterEffect(fullContent, index + 1, speed), speed);
      return;
    }

    setMessages((previous) =>
      previous.map((message, currentIndex) =>
        currentIndex === previous.length - 1 && message.role === 'assistant'
          ? { ...message, isTyping: false }
          : message,
      ),
    );
  }, []);

  const sendMessage = useCallback(
    async (rawInput?: string) => {
      const trimmedInput = (rawInput ?? input).trim();
      if (!trimmedInput || isLoading) return;

      const userMessage: Message = {
        id: Date.now().toString(),
        content: trimmedInput,
        role: 'user',
        timestamp: new Date(),
      };

      const title = trimmedInput.substring(0, 20) + (trimmedInput.length > 20 ? '...' : '');
      const assistantMessageId = (Date.now() + 1).toString();
      const loadingMessage: Message = {
        id: assistantMessageId,
        content: '',
        role: 'assistant',
        timestamp: new Date(),
        isTyping: true,
      };
      const baseMessages = [...messages, userMessage];

      setMessages([...baseMessages, loadingMessage]);
      setInput('');
      setIsLoading(true);

      try {
        const response = await apiClient.post('/api/chat', { message: trimmedInput });
        const assistantMessage: Message = {
          id: assistantMessageId,
          content: response.data.response,
          role: 'assistant',
          timestamp: new Date(),
        };
        const finalMessages = [...baseMessages, assistantMessage];

        setMessages((previous) =>
          previous.map((message) => (message.id === assistantMessageId ? assistantMessage : message)),
        );
        typeWriterEffect(response.data.response);
        onAddHistory?.('chat', title, `问：${trimmedInput}\n答：${response.data.response}`, {
          id: conversationIdRef.current,
          chatData: { messages: finalMessages },
        });
      } catch (error) {
        console.error('Error sending message:', error);
        const errorContent = '抱歉，系统暂时无法处理您的请求，请稍后再试。';
        const errorMessage: Message = {
          id: assistantMessageId,
          content: errorContent,
          role: 'assistant',
          timestamp: new Date(),
        };
        const finalMessages = [...baseMessages, errorMessage];

        setMessages((previous) =>
          previous.map((message) => (message.id === assistantMessageId ? errorMessage : message)),
        );
        onAddHistory?.('chat', title, `问：${trimmedInput}\n答：${errorContent}`, {
          id: conversationIdRef.current,
          chatData: { messages: finalMessages },
        });
      } finally {
        setIsLoading(false);
      }
    },
    [input, isLoading, messages, onAddHistory, typeWriterEffect],
  );

  useEffect(() => {
    if (autoSendMessage && autoSendToken) {
      void sendMessage(autoSendMessage);
    }
  }, [autoSendMessage, autoSendToken, sendMessage]);

  const formatTime = (date: Date) =>
    new Date(date).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="surface-card flex h-full min-h-0 flex-col overflow-hidden rounded-[24px] md:rounded-[30px]">
        <div className="shrink-0 border-b border-slate-200/70 bg-white/45 px-4 py-3 md:hidden">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Smart Chat</p>
              <p className="mt-1 text-sm font-medium text-slate-800">健康问题可直接输入</p>
            </div>
            <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs text-emerald-700">实时回复</div>
          </div>
        </div>

        <div
          ref={chatContainerRef}
          className="scrollbar-hide flex-1 min-h-0 overflow-y-auto px-4 py-5 md:px-7 md:py-6"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[360px] items-center justify-center">
              <div className="max-w-2xl text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[28px] bg-gradient-to-br from-emerald-100 via-white to-amber-50 text-[30px] text-emerald-800 shadow-[0_18px_36px_rgba(53,102,88,0.16)]">
                  <i className="fa fa-stethoscope"></i>
                </div>
                <div className="mx-auto inline-flex rounded-full border border-emerald-100 bg-emerald-50/80 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.22em] text-emerald-700">
                  Silver Medcare
                </div>
                <p className="mt-5 font-display text-[36px] leading-none text-slate-900 md:text-[48px]">欢迎使用银龄医问</p>
                <p className="mx-auto mt-5 max-w-xl text-[17px] leading-8 text-slate-500 md:text-[20px]">
                  请输入健康问题开始对话
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  {QUICK_QUESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void sendMessage(suggestion)}
                      className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 md:space-y-5">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`flex max-w-[92%] flex-col ${message.role === 'user' ? 'items-end' : 'items-start'} md:max-w-[78%]`}
                  >
                    <div
                      className={`rounded-[24px] px-4 py-3.5 shadow-sm md:rounded-[28px] md:px-5 md:py-4 ${
                        message.role === 'user'
                          ? 'bg-gradient-to-br from-slate-900 to-emerald-900 text-white'
                          : 'border border-[#eadfcb] bg-[#fffaf2] text-slate-800'
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words text-[16px] leading-8 md:text-[17px] md:leading-9">
                        {message.content}
                      </p>
                    </div>
                    <div className="mt-2 px-2 text-xs text-slate-400">{formatTime(message.timestamp)}</div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="rounded-[24px] border border-[#eadfcb] bg-[#fffaf2] px-5 py-4 text-slate-700 md:rounded-[28px]">
                    <div className="flex items-center gap-3">
                      <span className="text-[15px] font-medium text-slate-600 md:text-[16px]">思考中</span>
                      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-300"></span>
                      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-amber-300 [animation-delay:120ms]"></span>
                      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-slate-300 [animation-delay:240ms]"></span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mobile-safe-bottom shrink-0 border-t border-slate-200/80 bg-white/60 px-3 py-3 md:px-6 md:py-5">
          <div className="soft-ring flex items-end gap-3 rounded-[22px] border border-slate-200 bg-white/92 px-3 py-3 md:rounded-[26px]">
            <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 md:flex">
              <i className="fa fa-commenting-o"></i>
            </div>
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && void sendMessage()}
              className="flex-1 bg-transparent py-2 text-[15px] text-slate-800 outline-none placeholder:text-slate-400"
              placeholder="请输入健康问题"
            />
            <button
              onClick={() => void sendMessage()}
              className="rounded-[18px] bg-gradient-to-r from-emerald-700 to-slate-900 px-4 py-3 text-sm font-medium text-white transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40 md:rounded-2xl md:px-5"
              disabled={isLoading}
            >
              发送
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
