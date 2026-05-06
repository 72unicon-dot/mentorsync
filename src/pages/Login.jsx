import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('이메일과 비밀번호를 입력해 주세요.');
      return;
    }
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError('로그인 실패: 정보를 확인해 주세요.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-10 bg-white font-roboto">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2">
            <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
              <BookOpen className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-black text-primary tracking-tight">MentorSync</span>
          </div>
          <p className="mt-3 text-sm text-gray-500 font-medium">AI 기반 멘토링 관리 플랫폼</p>
        </div>

        <div className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-500 text-xs font-bold p-3 rounded-lg text-center">
              {error}
            </div>
          )}
          <Input 
            label="이메일" 
            placeholder="이메일 입력" 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input 
            label="비밀번호" 
            placeholder="비밀번호 입력" 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="pt-2 space-y-3">
            <Button onClick={handleLogin} className="w-full text-lg py-4">
              로그인
            </Button>
            <button className="bg-white border border-gray-300 text-gray-700 py-4 px-4 rounded-lg w-full font-bold hover:bg-gray-50 transition duration-200 text-lg">
              회원가입
            </button>
          </div>
          <p className="text-center text-sm text-primary font-bold hover:underline cursor-pointer">
            비밀번호를 잊으셨나요?
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
