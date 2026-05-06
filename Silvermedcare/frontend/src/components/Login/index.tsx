import React, { useState } from 'react';

interface LoginProps {
  onLogin: (email: string, password: string) => void;
  onRegister: (name: string, email: string, password: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onRegister }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (isLogin) {
      onLogin(email, password);
      return;
    }

    if (password !== confirmPassword) {
      alert('两次输入的密码不一致。');
      return;
    }

    onRegister(name, email, password);
  };

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-[920px] overflow-hidden rounded-[24px] border border-white/70 bg-[#fcfaf4] shadow-2xl md:rounded-[28px]">
        <div className="flex min-h-[560px] flex-col md:flex-row">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#163a34] via-[#27524a] to-[#7c8d69] px-5 py-6 text-center text-white md:hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,240,214,0.26),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(199,235,226,0.22),transparent_30%)]"></div>
            <div className="relative">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-[20px] border border-white/15 bg-white/10 backdrop-blur-sm">
                <i className="fa fa-heartbeat text-3xl"></i>
              </div>
              <h1 className="font-display text-[32px]">银龄医问</h1>
              <p className="mt-2 text-sm text-white/80">面向移动端优化的健康咨询入口</p>
            </div>
          </div>

          <div className="relative hidden items-center justify-center overflow-hidden bg-gradient-to-br from-[#163a34] via-[#27524a] to-[#7c8d69] px-8 py-10 text-center text-white md:flex md:w-[40%]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,240,214,0.26),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(199,235,226,0.22),transparent_30%)]"></div>
            <div className="relative max-w-[220px]">
              <h1 className="mb-4 font-display text-[38px]">银龄医问</h1>
              <p className="mb-6 text-[15px] text-white/80">您的在线家庭健康顾问</p>
              <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-[28px] border border-white/15 bg-white/10 backdrop-blur-sm">
                <i className="fa fa-heartbeat text-5xl"></i>
              </div>
              <p className="text-sm leading-7 opacity-90">
                专业医疗智能助手
                <br />
                以更清晰的方式整理健康信息
              </p>
            </div>
          </div>

          <div className="flex w-full items-start bg-[#fcfaf4] px-4 py-5 md:w-[60%] md:items-center md:px-8 md:py-8">
            <div className="w-full">
              <div className="mb-5 flex items-start justify-between gap-4 md:mb-6 md:items-center">
                <div>
                  <h2 className="font-display text-[28px] text-slate-900 md:text-[32px]">{isLogin ? '登录' : '注册'}</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    {isLogin ? '请输入账户信息以继续使用。' : '创建新账户后即可开始使用。'}
                  </p>
                </div>
                <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
                  <i className="fa fa-user-md"></i>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                {!isLogin && (
                  <div className="mb-4">
                    <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-800">
                      姓名
                    </label>
                    <div className="relative">
                      <i className="fa fa-user absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                      <input
                        type="text"
                        id="name"
                        className="w-full rounded-xl border border-[#dfd8ca] bg-white/75 py-3 pl-10 pr-4 text-[15px] transition-all focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                        placeholder="请输入您的姓名"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="mb-4">
                  <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-800">
                    {isLogin ? '邮箱或手机号' : '邮箱'}
                  </label>
                  <div className="relative">
                    <i
                      className={`fa ${
                        isLogin ? 'fa-user' : 'fa-envelope'
                      } absolute left-3 top-1/2 -translate-y-1/2 text-slate-400`}
                    ></i>
                    <input
                      type={isLogin ? 'text' : 'email'}
                      id="email"
                      className="w-full rounded-xl border border-[#dfd8ca] bg-white/75 py-3 pl-10 pr-4 text-[15px] transition-all focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                      placeholder={isLogin ? '请输入邮箱或手机号' : '请输入邮箱地址'}
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-800">
                    密码
                  </label>
                  <div className="relative">
                    <i className="fa fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                    <input
                      type={
                        isLogin ? (showPassword ? 'text' : 'password') : showRegisterPassword ? 'text' : 'password'
                      }
                      id="password"
                      className="w-full rounded-xl border border-[#dfd8ca] bg-white/75 py-3 pl-10 pr-10 text-[15px] transition-all focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                      placeholder={isLogin ? '请输入密码' : '请设置密码'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-emerald-700"
                      onClick={() =>
                        isLogin ? setShowPassword(!showPassword) : setShowRegisterPassword(!showRegisterPassword)
                      }
                    >
                      <i
                        className={`fa ${
                          isLogin
                            ? showPassword
                              ? 'fa-eye-slash'
                              : 'fa-eye'
                            : showRegisterPassword
                            ? 'fa-eye-slash'
                            : 'fa-eye'
                        }`}
                      ></i>
                    </button>
                  </div>
                </div>

                {!isLogin && (
                  <div className="mb-4">
                    <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-slate-800">
                      确认密码
                    </label>
                    <div className="relative">
                      <i className="fa fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
                      <input
                        type="password"
                        id="confirmPassword"
                        className="w-full rounded-xl border border-[#dfd8ca] bg-white/75 py-3 pl-10 pr-4 text-[15px] transition-all focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                        placeholder="请再次输入密码"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        required
                      />
                    </div>
                  </div>
                )}

                {isLogin && (
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <div className="flex items-center">
                      <input
                        id="remember-me"
                        type="checkbox"
                        className="h-4 w-4 rounded border-gray-300 text-emerald-700 focus:ring-emerald-700"
                      />
                      <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600">
                        记住我
                      </label>
                    </div>
                    <a href="#" className="text-sm text-emerald-800 hover:underline">
                      忘记密码？
                    </a>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-gradient-to-r from-emerald-800 to-slate-900 px-4 py-3 font-medium text-white transition-all hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
                >
                  {isLogin ? '登录' : '注册'}
                </button>
              </form>

              <div className="mt-5 text-center">
                <p className="text-sm text-slate-600">
                  {isLogin ? '还没有账号？' : '已有账号？'}
                  <button
                    onClick={() => setIsLogin(!isLogin)}
                    className="ml-1 font-medium text-emerald-800 hover:underline"
                  >
                    {isLogin ? '立即注册' : '立即登录'}
                  </button>
                </p>
              </div>

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#e7dfd0]"></div>
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-[#fcfaf4] px-4 text-sm text-slate-500">或使用以下方式登录</span>
                </div>
              </div>

              <div className="flex justify-center space-x-4">
                <button className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ded7c9] text-slate-600 transition-all hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800">
                  <i className="fa fa-weixin"></i>
                </button>
                <button className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ded7c9] text-slate-600 transition-all hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800">
                  <i className="fa fa-qq"></i>
                </button>
                <button className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ded7c9] text-slate-600 transition-all hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800">
                  <i className="fa fa-weibo"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
