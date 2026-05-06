import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, StopCircle, Clock, Save, Loader2 } from 'lucide-react';
import Layout from '../components/Layout';
import Button from '../components/Button';
import Card from '../components/Card';
import { useRecorder } from '../hooks/useRecorder';
import { transcribeAudio, analyzeContent } from '../utils/api';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

const Mentoring = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isRecording, audioBlob, startRecording, stopRecording } = useRecorder();
  const [seconds, setSeconds] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  useEffect(() => {
    if (audioBlob) {
      handleTranscription(audioBlob);
    }
  }, [audioBlob]);

  const handleTranscription = async (blob) => {
    setIsProcessing(true);
    try {
      const text = await transcribeAudio(blob);
      setTranscription(prev => prev + (prev ? '\n' : '') + text);
    } catch (err) {
      console.error(err);
      alert('음성 변환 실패: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = async () => {
    if (!transcription) {
      alert('녹음된 내용이 없습니다.');
      return;
    }
    
    setIsProcessing(true);
    try {
      // 1. Analyze with GPT-4o
      const analysis = await analyzeContent('mentoring', transcription);
      
      // 2. Save to Firestore
      await addDoc(collection(db, 'mentorings'), {
        userId: user.uid,
        duration: formatTime(seconds),
        content: transcription,
        summary: analysis.summary,
        keyPoints: analysis.keyPoints,
        suggestions: analysis.suggestions,
        createdAt: serverTimestamp()
      });
      
      // 3. Navigate to summary
      navigate('/summary', { state: { analysis } });
    } catch (err) {
      console.error(err);
      alert('분석 및 저장 실패: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Layout 
      title="멘토링 기록" 
      backAction={() => navigate('/dashboard')}
    >
      <div className="flex flex-col h-full space-y-6">
        <Card className="flex flex-col items-center justify-center p-10 space-y-6 bg-gradient-to-b from-blue-50 to-white">
          <div className="flex items-center gap-2 text-primary font-black text-2xl tracking-widest">
            <Clock className="w-6 h-6" />
            {formatTime(seconds)}
          </div>

          <div className="relative">
            <button 
              onClick={isRecording ? stopRecording : startRecording}
              className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl ${
                isRecording 
                ? 'bg-red-500 scale-110 shadow-red-200' 
                : 'bg-primary hover:bg-blue-600 shadow-blue-200'
              }`}
            >
              {isRecording ? <StopCircle className="w-14 h-14 text-white" /> : <Mic className="w-14 h-14 text-white" />}
            </button>
            {isRecording && (
              <div className="absolute inset-0 rounded-full animate-ping bg-red-400 opacity-20 -z-10" />
            )}
          </div>

          <div className="text-center">
            <p className={`text-lg font-bold mb-1 ${isRecording ? 'text-red-500' : 'text-gray-700'}`}>
              {isRecording ? '기록 중...' : '멘토링 시작'}
            </p>
            <p className="text-sm text-gray-400 font-medium italic">
              음성 데이터는 AI가 실시간으로 분석합니다
            </p>
          </div>
        </Card>

        {/* Real-time Transcription View */}
        <div className="flex-1 space-y-3">
          <h3 className="text-sm font-black text-gray-700 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-primary rounded-full" />
            실시간 텍스트 변환 결과
          </h3>
          <div className="bg-white border border-gray-100 rounded-xl p-5 h-48 overflow-y-auto shadow-sm italic text-gray-600 text-sm leading-relaxed">
            {isProcessing && <Loader2 className="w-4 h-4 animate-spin text-primary mb-2" />}
            {transcription || (isRecording ? '음성을 텍스트로 변환하고 있습니다...' : '녹음을 시작하면 여기에 텍스트가 표시됩니다.')}
          </div>
        </div>

        <Button 
          onClick={handleSave} 
          disabled={isRecording || !transcription || isProcessing}
          className={`w-full py-4 text-lg shadow-xl shadow-blue-100 ${isRecording || !transcription || isProcessing ? 'opacity-50 pointer-events-none' : ''}`}
        >
          {isProcessing ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
          기록 종료 및 AI 요약 생성
        </Button>
      </div>
    </Layout>
  );
};

export default Mentoring;
