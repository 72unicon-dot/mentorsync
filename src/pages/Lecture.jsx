import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Send, Loader2, Upload, FileCheck } from 'lucide-react';
import Layout from '../components/Layout';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import { useRecorder } from '../hooks/useRecorder';
import { transcribeAudio, analyzeContent, extractPdfText } from '../utils/api';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

const Lecture = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isRecording, audioBlob, startRecording, stopRecording } = useRecorder();
  const [lectureTitle, setLectureTitle] = useState('AI 기초 — 3강: 머신러닝 개요');
  const [content, setContent] = useState('');
  const [referenceText, setReferenceText] = useState('');
  const [pdfName, setPdfName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);

  useEffect(() => {
    if (audioBlob) {
      handleTranscription(audioBlob);
    }
  }, [audioBlob]);

  const handleTranscription = async (blob) => {
    setIsProcessing(true);
    try {
      const text = await transcribeAudio(blob);
      setContent(prev => prev + (prev ? '\n' : '') + text);
    } catch (err) {
      console.error(err);
      alert('음성 변환 실패: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setPdfName(file.name);
    setIsExtracting(true);
    try {
      const text = await extractPdfText(file);
      setReferenceText(text);
    } catch (err) {
      console.error(err);
      alert('PDF 텍스트 추출 실패: ' + err.message);
      setPdfName('');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSubmit = async () => {
    if (!content) {
      alert('강의 내용을 입력해 주세요.');
      return;
    }
    
    setIsProcessing(true);
    try {
      // 1. Analyze with GPT-4o
      const analysis = await analyzeContent('lecture', content, referenceText);
      
      // 2. Save to Firestore
      await addDoc(collection(db, 'lectures'), {
        userId: user.uid,
        title: lectureTitle,
        content,
        referenceText,
        summary: analysis.summary,
        matchScore: analysis.matchScore,
        comparison: analysis.comparison,
        recommendations: analysis.recommendations,
        createdAt: serverTimestamp()
      });
      
      // 3. Navigate to resources
      navigate('/resources', { state: { analysis } });
    } catch (err) {
      console.error(err);
      alert('분석 및 저장 실패: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Layout 
      title="강의 내용 입력" 
      backAction={() => navigate('/dashboard')}
    >
      <div className="space-y-5">
        <Input 
          label="강의 제목" 
          placeholder="강의 제목 입력" 
          value={lectureTitle}
          onChange={(e) => setLectureTitle(e.target.value)}
        />

        {/* PDF Material Upload */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">사전 강의 자료 (PDF)</label>
          <div className="relative">
            <input 
              type="file" 
              accept=".pdf" 
              onChange={handlePdfUpload}
              className="hidden" 
              id="pdf-upload"
            />
            <label 
              htmlFor="pdf-upload"
              className={`flex items-center justify-center gap-3 p-4 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                pdfName ? 'border-primary bg-blue-50' : 'border-gray-200 hover:border-primary hover:bg-gray-50'
              }`}
            >
              {isExtracting ? (
                <Loader2 className="w-5 h-5 text-primary animate-spin" />
              ) : pdfName ? (
                <FileCheck className="w-5 h-5 text-primary" />
              ) : (
                <Upload className="w-5 h-5 text-gray-400" />
              )}
              <span className={`text-sm font-bold ${pdfName ? 'text-primary' : 'text-gray-500'}`}>
                {isExtracting ? 'PDF 분석 중...' : pdfName || '강의 자료(PDF) 업로드'}
              </span>
            </label>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">강의 내용</label>
          <textarea 
            rows="6" 
            placeholder="강의 내용을 입력하세요..."
            className="input-field resize-none h-40 leading-relaxed"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        {/* Voice Recording Area */}
        <Card className="text-center p-6 space-y-4 border-2 border-dashed border-gray-100">
          <p className="text-sm font-bold text-gray-600">음성 녹음으로 강의 내용 추가</p>
          <div className="flex flex-col items-center gap-3">
            <button 
              onClick={isRecording ? stopRecording : startRecording}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl ${
                isRecording ? 'bg-red-500 recording-pulse' : 'bg-primary hover:bg-blue-600'
              }`}
            >
              <Mic className="w-8 h-8 text-white" />
            </button>
            <p className={`text-xs font-bold transition-colors ${isRecording ? 'text-red-500' : 'text-gray-400'}`}>
              {isRecording ? '녹음 중... (버튼을 눌러 중지)' : '버튼을 눌러 녹음 시작'}
            </p>
          </div>
          
          {(isRecording || isProcessing) && (
            <div className="flex items-center justify-center gap-1.5 h-10 mt-2">
              {isProcessing ? (
                <div className="flex items-center gap-2 text-primary font-bold text-xs italic">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  AI 분석 및 변환 중...
                </div>
              ) : (
                [12, 28, 40, 24, 16, 32, 20].map((h, i) => (
                  <div 
                    key={i} 
                    className="w-1.5 bg-primary rounded-full wave-bar"
                    style={{ height: `${h}px`, animationDelay: `${i * 0.15}s` }}
                  />
                ))
              )}
            </div>
          )}
        </Card>

        <Button 
          onClick={handleSubmit} 
          disabled={isProcessing}
          className={`w-full py-4 text-lg shadow-lg shadow-blue-100 ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}
        >
          {isProcessing ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Send className="w-5 h-5 mr-2" />}
          제출 및 자료 추천 요청
        </Button>
      </div>
    </Layout>
  );
};

export default Lecture;
