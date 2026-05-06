import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FileText, CheckCircle2, MessageSquare, ChevronRight } from 'lucide-react';
import Layout from '../components/Layout';
import Button from '../components/Button';
import Card from '../components/Card';

const Summary = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { analysis } = location.state || {};

  const data = analysis || {
    summary: "멘토링 요약 정보가 없습니다. 다시 시도해 주세요.",
    keyPoints: [],
    suggestions: []
  };

  return (
    <Layout 
      title="멘토링 요약 보고서" 
      backAction={() => navigate('/mentoring')}
    >
      <div className="space-y-6 pb-10">
        {/* Core Summary */}
        <div className="space-y-2 text-center py-4">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3">
            <FileText className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-black text-gray-800">AI 세션 요약</h3>
          <p className="text-sm text-gray-500 font-medium leading-relaxed max-w-[320px] mx-auto">
            {data.summary}
          </p>
        </div>

        {/* Key Points */}
        <div className="space-y-3">
          <h4 className="text-sm font-black text-gray-700 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-primary rounded-full" />
            핵심 인사이트
          </h4>
          <div className="grid grid-cols-1 gap-3">
            {data.keyPoints && data.keyPoints.map((point, index) => (
              <Card key={index} className="p-4 flex items-start gap-4">
                <div className={`w-10 h-10 ${point.color || 'bg-blue-50'} rounded-lg flex items-center justify-center shrink-0`}>
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">{point.text}</p>
                </div>
              </Card>
            ))}
            {(!data.keyPoints || data.keyPoints.length === 0) && <p className="text-center text-gray-400 text-sm py-4">기록된 핵심 포인트가 없습니다.</p>}
          </div>
        </div>

        {/* Action Items */}
        <div className="space-y-3">
          <h4 className="text-sm font-black text-gray-700 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-secondary rounded-full" />
            다음 액션 및 제안
          </h4>
          <Card className="divide-y divide-gray-50 overflow-hidden">
            {data.suggestions && data.suggestions.map((suggestion, index) => (
              <div key={index} className="p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors cursor-pointer group">
                <MessageSquare className="w-4 h-4 text-secondary shrink-0" />
                <p className="text-sm font-medium text-gray-600 flex-1">{suggestion}</p>
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-secondary" />
              </div>
            ))}
            {(!data.suggestions || data.suggestions.length === 0) && <p className="p-4 text-center text-gray-400 text-sm">제안 사항이 없습니다.</p>}
          </Card>
        </div>

        <Button onClick={() => navigate('/feedback')} className="w-full py-4 shadow-xl shadow-blue-100">
          피드백 작성하기
        </Button>
      </div>
    </Layout>
  );
};

export default Summary;
