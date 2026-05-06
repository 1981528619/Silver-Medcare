import { useEffect, useRef, useState } from 'react';
import ChatInterface from './components/ChatInterface';
import DrugInteraction from './components/DrugInteraction';
import ImageUpload from './components/ImageUpload';
import Login from './components/Login';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  isTyping?: boolean;
}

interface HistoryItem {
  id: string;
  type: 'chat' | 'image' | 'interaction';
  title: string;
  content: string;
  timestamp: Date;
  chatData?: {
    messages: Message[];
  };
  imageData?: {
    drugName: string;
    instructions: string;
    preview?: string;
  };
  interactionData?: {
    drug1: string;
    drug2: string;
    canTakeTogether: boolean;
    message: string;
  };
}

type AddHistoryPayload = Partial<HistoryItem> & {
  id?: string;
};

type AddHistoryHandler = (
  type: 'chat' | 'image' | 'interaction',
  title: string,
  content: string,
  data?: AddHistoryPayload,
) => void;

const HISTORY_STORAGE_KEY = 'medical-ai-history';
const USER_STORAGE_KEY = 'user';
const REGISTERED_USERS_STORAGE_KEY = 'registeredUsers';

const reviveHistory = (rawHistory: string | null): HistoryItem[] => {
  if (!rawHistory) return [];

  try {
    const parsedHistory = JSON.parse(rawHistory) as Array<
      Omit<HistoryItem, 'timestamp'> & {
        timestamp: string;
        chatData?: {
          messages: Array<Omit<Message, 'timestamp'> & { timestamp: string }>;
        };
      }
    >;

    return parsedHistory.map((item) => ({
      ...item,
      timestamp: new Date(item.timestamp),
      chatData: item.chatData
        ? {
            messages: item.chatData.messages.map((message) => ({
              ...message,
              timestamp: new Date(message.timestamp),
            })),
          }
        : undefined,
    }));
  } catch {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
    return [];
  }
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<{ email: string; name?: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'image' | 'interaction'>('chat');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeHistoryItem, setActiveHistoryItem] = useState<HistoryItem | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem(USER_STORAGE_KEY);
    if (!savedUser) return;

    try {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setIsAuthenticated(true);
    } catch {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    setHistory(reviveHistory(localStorage.getItem(HISTORY_STORAGE_KEY)));
  }, []);

  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!profileMenuRef.current?.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };

    if (showProfileMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showProfileMenu]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
        return;
      }

      setIsSidebarOpen(false);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogin = (email: string, password: string) => {
    const registeredUsers = JSON.parse(localStorage.getItem(REGISTERED_USERS_STORAGE_KEY) || '[]');
    const matchedUser = registeredUsers.find(
      (registeredUser: { email: string; password: string }) =>
        registeredUser.email === email && registeredUser.password === password,
    );

    if (!matchedUser) {
      alert('账号或密码错误，请检查后重试。');
      return;
    }

    const userData = { email: matchedUser.email, name: matchedUser.name };
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    setShowLoginModal(false);
    setShowProfileMenu(false);
  };

  const handleRegister = (name: string, email: string, password: string) => {
    const registeredUsers = JSON.parse(localStorage.getItem(REGISTERED_USERS_STORAGE_KEY) || '[]');
    const existingUser = registeredUsers.find((registeredUser: { email: string }) => registeredUser.email === email);

    if (existingUser) {
      alert('该邮箱已注册，请直接登录。');
      return;
    }

    const newUser = { name, email, password };
    const updatedUsers = [...registeredUsers, newUser];
    const userData = { name, email };

    localStorage.setItem(REGISTERED_USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
    setIsAuthenticated(true);
    setShowLoginModal(false);
    setShowProfileMenu(false);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem(USER_STORAGE_KEY);
    setShowProfileMenu(false);
  };

  const handleClearHistory = () => {
    const shouldClear = window.confirm('确认清空全部历史记录吗？此操作无法撤销。');
    if (!shouldClear) return;

    setHistory([]);
    setActiveHistoryItem(null);
    setActiveTab('chat');
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  };

  const addHistory: AddHistoryHandler = (type, title, content, data) => {
    const itemId = data?.id || Date.now().toString();
    const newItem: HistoryItem = {
      id: itemId,
      type,
      title,
      content,
      timestamp: new Date(),
      ...data,
    };

    setHistory((previous) => {
      const existingIndex = previous.findIndex((item) => item.id === itemId);
      if (existingIndex === -1) {
        return [newItem, ...previous];
      }

      const nextHistory = [...previous];
      nextHistory[existingIndex] = {
        ...nextHistory[existingIndex],
        ...newItem,
      };

      const [updatedItem] = nextHistory.splice(existingIndex, 1);
      return [updatedItem, ...nextHistory];
    });
  };

  const handleHistoryItemClick = (item: HistoryItem) => {
    setActiveHistoryItem(item);
    setActiveTab(item.type);

    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const selectTab = (tab: 'chat' | 'image' | 'interaction') => {
    setActiveTab(tab);
    setActiveHistoryItem(null);

    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const formatTime = (date: Date) => {
    const currentDate = new Date(date);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return `今天 ${currentDate.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
    }

    if (diffDays === 1) {
      return `昨天 ${currentDate.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
    }

    return currentDate.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
  };

  const sidebarClasses = isSidebarOpen
    ? 'translate-x-0 opacity-100 pointer-events-auto'
    : '-translate-x-full opacity-0 pointer-events-none md:translate-x-0 md:opacity-100 md:pointer-events-auto';

  return (
    <div className="h-[100dvh] overflow-hidden p-2.5 md:p-5">
      <div className="relative mx-auto flex h-[calc(100dvh-20px)] max-w-[1600px] gap-3 overflow-hidden md:h-[calc(100dvh-40px)] md:gap-5">
        <div
          className={`fixed inset-y-3 left-3 z-40 w-[min(82vw,315px)] transition-all duration-300 md:static md:inset-auto md:w-[341px] md:translate-x-0 md:opacity-100 ${sidebarClasses}`}
        >
          <aside className="surface-panel flex h-full flex-col overflow-hidden rounded-[26px] md:rounded-[30px]">
            <div className="border-b border-black/5 p-5 md:p-[1.65rem]">
              <div className="hero-glow">
                <div className="flex items-center gap-3.5">
                  <div className="soft-ring flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-200 via-white to-amber-100 text-emerald-900 md:h-[53px] md:w-[53px]">
                    <i className="fa fa-heartbeat text-[20px] md:text-[24px]"></i>
                  </div>
                  <div>
                    <h1 className="font-display text-[28px] leading-none text-slate-800 md:text-[33px]">银龄医问</h1>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-slate-500 md:text-[13px] md:tracking-[0.19em]">
                      Silver Medcare
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-4 pt-4 md:px-6 md:pt-6">
              <p className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500 md:text-[12px]">
                功能导航
              </p>
              <nav className="space-y-2">
                {[
                  { key: 'chat', icon: 'comments-o', label: '医疗智能对话', meta: '健康咨询知识问答' },
                  { key: 'image', icon: 'camera', label: '药品图片识别', meta: '识别图片生成说明' },
                  { key: 'interaction', icon: 'shield', label: '药物相互作用', meta: '双药联用风险速查' },
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => selectTab(item.key as 'chat' | 'image' | 'interaction')}
                    className={`w-full rounded-[20px] px-4 py-3.5 text-left transition-all duration-300 md:rounded-[24px] md:px-[1.15rem] md:py-[1.1rem] ${
                      activeTab === item.key
                        ? 'bg-gradient-to-br from-slate-900 to-emerald-900 text-white shadow-[0_22px_42px_rgba(22,44,39,0.24)]'
                        : 'surface-card text-slate-700 hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-9 w-9 items-center justify-center rounded-2xl md:h-11 md:w-11 ${
                          activeTab === item.key ? 'bg-white/14 text-white' : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        <i className={`fa fa-${item.icon} text-[15px] md:text-[17px]`}></i>
                      </div>
                      <div>
                        <p className="text-[14px] font-semibold md:text-[16.5px]">{item.label}</p>
                        <p className={`mt-1 text-[11px] md:text-[13px] ${activeTab === item.key ? 'text-white/70' : 'text-slate-500'}`}>
                          {item.meta}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </nav>
            </div>

            <div className="mt-5 flex-1 px-4 pb-4 md:mt-6 md:px-6 md:pb-6">
              <div className="surface-card flex h-full min-h-[220px] flex-col rounded-[22px] p-4 md:rounded-[26px]">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500 md:text-[12px]">
                    历史记录
                  </p>
                  {history.length > 0 && (
                    <button
                      onClick={handleClearHistory}
                      className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 md:text-[13px]"
                    >
                      清空全部
                    </button>
                  )}
                </div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs text-slate-400 md:text-[13px]">{history.length} 条</span>
                </div>
                <div className="scrollbar-hide space-y-2 overflow-y-auto pr-1">
                  {history.length === 0 ? (
                    <div className="rounded-[18px] border border-dashed border-slate-200 bg-slate-50/90 p-5 text-center text-sm text-slate-500 md:rounded-[22px]">
                      暂无历史记录
                    </div>
                  ) : (
                    history.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleHistoryItemClick(item)}
                        className="w-full rounded-[18px] border border-slate-100 bg-white/90 px-4 py-3 text-left transition hover:border-emerald-100 hover:bg-emerald-50/50 md:rounded-[20px]"
                      >
                        <p className="line-clamp-1 text-[13px] font-medium text-slate-800 md:text-[14.5px]">{item.title}</p>
                        <p className="mt-1 text-xs text-slate-500 md:text-[12.5px]">{formatTime(item.timestamp)}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {isSidebarOpen && (
          <button
            className="fixed inset-0 z-30 bg-slate-950/20 backdrop-blur-[2px] md:hidden"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="关闭侧边栏"
          />
        )}

        <main className="surface-panel relative z-10 flex min-w-0 min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] md:rounded-[34px]">
          <header className="glass flex items-center justify-between px-4 py-4 md:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => setIsSidebarOpen((previous) => !previous)}
                className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white/80 text-slate-700 md:hidden"
                aria-label="切换侧边栏"
              >
                <i className="fa fa-bars"></i>
              </button>
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Health Studio</p>
                <h2 className="font-display truncate text-[26px] leading-none text-slate-800 md:text-[34px]">
                  {activeTab === 'chat'
                    ? '医疗智能助手'
                    : activeTab === 'image'
                      ? '药品图片识别'
                      : '药物相互作用'}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2" ref={profileMenuRef}>
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu((previous) => !previous)}
                  className="soft-ring flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-white/80 bg-gradient-to-br from-emerald-100 via-white to-amber-50 text-slate-800"
                >
                  {isAuthenticated ? (
                    <span className="text-sm font-semibold">
                      {(user?.name || user?.email || 'U').slice(0, 1).toUpperCase()}
                    </span>
                  ) : (
                    <i className="fa fa-user text-[16px]"></i>
                  )}
                </button>

                {showProfileMenu && (
                  <div className="surface-card absolute right-0 top-[calc(100%+10px)] z-20 w-[min(72vw,288px)] rounded-[24px] p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-amber-50 text-emerald-900">
                        {isAuthenticated ? (
                          <span className="text-sm font-semibold">
                            {(user?.name || user?.email || 'U').slice(0, 1).toUpperCase()}
                          </span>
                        ) : (
                          <i className="fa fa-user"></i>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[15px] font-semibold text-slate-800">
                          {isAuthenticated ? user?.name || user?.email : '访客模式'}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {isAuthenticated ? '已登录，可保存当前对话记录。' : '点击下方按钮即可登录或注册。'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2">
                      <button
                        onClick={isAuthenticated ? handleLogout : () => setShowLoginModal(true)}
                        className="w-full rounded-2xl bg-gradient-to-r from-emerald-700 to-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:opacity-95"
                      >
                        {isAuthenticated ? '退出登录' : '打开登录'}
                      </button>
                      {!isAuthenticated && (
                        <p className="px-1 text-xs leading-6 text-slate-500">
                          登录后可保存身份信息，并在后续扩展中接入个人健康记录。
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className="mobile-safe-bottom flex-1 min-h-0 overflow-hidden bg-transparent p-3 md:p-7">
            {activeTab === 'chat' ? (
              <div className="mx-auto flex h-full min-h-0 w-full max-w-6xl flex-col overflow-hidden">
                <ChatInterface
                  onAddHistory={addHistory}
                  historyId={activeHistoryItem?.type === 'chat' ? activeHistoryItem.id : undefined}
                  initialMessages={activeHistoryItem?.type === 'chat' ? activeHistoryItem.chatData?.messages : undefined}
                />
              </div>
            ) : activeTab === 'image' ? (
              <div className="scrollbar-hide h-full overflow-y-auto">
                <ImageUpload
                  onAddHistory={addHistory}
                  initialResult={activeHistoryItem?.type === 'image' ? activeHistoryItem.imageData : undefined}
                />
              </div>
            ) : (
              <div className="scrollbar-hide h-full overflow-y-auto">
                <DrugInteraction
                  onAddHistory={addHistory}
                  initialResult={
                    activeHistoryItem?.type === 'interaction' ? activeHistoryItem.interactionData : undefined
                  }
                />
              </div>
            )}
          </div>
        </main>
      </div>

      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/34 p-3 backdrop-blur-md md:p-4">
          <button onClick={() => setShowLoginModal(false)} className="absolute inset-0" aria-label="关闭登录框" />
          <div className="relative z-10 w-full max-w-[920px]">
            <Login onLogin={handleLogin} onRegister={handleRegister} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
