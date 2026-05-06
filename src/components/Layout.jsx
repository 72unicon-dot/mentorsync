import React from 'react';
import { LogOut, BookOpen, Home, Mic, MessageSquare, CheckCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const Layout = ({ children, title, subtitle, showNav = true, backAction }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { id: 'dashboard', path: '/dashboard', label: '홈', icon: Home },
    { id: 'lecture', path: '/lecture', label: '강의', icon: BookOpen },
    { id: 'mentoring', path: '/mentoring', label: '멘토링', icon: Mic },
    { id: 'feedback', path: '/feedback', label: '피드백', icon: CheckCircle },
  ];

  return (
    <div className="min-h-screen bg-bg flex flex-col pb-16 md:pb-0">
      {showNav && (
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-3">
            {backAction && (
              <button onClick={backAction} className="text-gray-500 hover:text-primary transition">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
              </button>
            )}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-primary text-lg hidden sm:inline">MentorSync</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-primary font-bold text-sm">김</div>
            <button onClick={() => navigate('/')} className="text-sm text-gray-500 hover:text-red-500 transition flex items-center gap-1">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          </div>
        </header>
      )}
      
      <main className="flex-1 px-4 py-6 max-w-2xl mx-auto w-full">
        {(title || subtitle) && (
          <div className="mb-6">
            {title && <h1 className="text-xl font-bold text-gray-800">{title}</h1>}
            {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
          </div>
        )}
        {children}
      </main>

      {showNav && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-2 flex justify-around z-20 md:hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center py-1 px-2 text-xs gap-0.5 transition ${
                  isActive ? 'text-primary' : 'text-gray-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
                {isActive && <div className="w-1 h-1 bg-primary rounded-full mt-0.5" />}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
};

export default Layout;
