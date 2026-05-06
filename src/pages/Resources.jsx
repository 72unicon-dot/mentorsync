import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Video, FileText, ChevronRight, Share2, Target, Info } from 'lucide-react';
import Layout from '../components/Layout';
import Button from '../components/Button';
import Card from '../components/Card';

const Resources = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { analysis } = location.state || {};

  // Mock data if no analysis passed (for testing)
  const data = analysis || {
    summary: "강의 분석 정보가 없습니다. 다시 시도해 주세요.",
    matchScore: 0,
    comparison: "교재 데이터가 없어 비교 분석을 진행할 수 없습니다.",
    recommendations: []
  };

  const getIcon = (type) => {
    switch (type) {
      case 'video': return <Video className="w-5 h-5 text-red-500" />;
      case 'doc': return <FileText className="w-5 h-5 text-blue-500" />;
      default: return <BookOpen className="w-5 h-5 text-primary" />;
    }
  };

  return (
    <Layout 
      title="AI 분석 결과" 
      backAction={() => navigate('/lecture')}
    >
      <div className="space-y-6 pb-6">
        {/* Match Score Section */}
        <div className="space-y-3">
          <h3 className="text-sm font-black text-gray-700 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-primary rounded-full" />
            교재 일치도 분석
          </h3>
          <Card className="p-6 flex flex-col items-center gap-4 bg-gradient-to-br from-blue-50 to-white border-none shadow-md">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64" cy="64" r="58"
                  fill="transparent"
                  stroke="#E5E7EB"
                  strokeWidth="8"
                />
                <circle
                  cx="64" cy="64" r="58"
                  fill="transparent"
                  stroke="#4B8BF4"
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 58}
                  strokeDashoffset={2 * Math.PI * 58 * (1 - (data.matchScore || 0) / 100)}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-primary">{data.matchScore || 0}%</span>
                <span className="text-[10px] font-bold text-gray-400 uppercase">일치도</span>
              </div>
            </div>
            
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 w-full flex items-start gap-3 border border-blue-100">
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-xs text-gray-600 font-medium leading-relaxed">
                {data.comparison}
              </p>
            </div>
          </Card>
        </div>

        {/* Lecture Summary */}
        <div className="space-y-2">
          <h3 className="text-sm font-black text-gray-700 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-primary rounded-full" />
            강의 요약
          </h3>
          <Card className="bg-blue-50 border-none p-5">
            <p className="text-sm text-gray-700 leading-relaxed font-medium italic">
              "{data.summary}"
            </p>
          </Card>
        </div>

        {/* Recommended Resources */}
        <div className="space-y-3">
          <h3 className="text-sm font-black text-gray-700 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-secondary rounded-full" />
            맞춤형 추천 자료
          </h3>
          
          <div className="space-y-3">
            {data.recommendations && data.recommendations.map((res, index) => (
              <Card key={index} className="p-4 flex items-center gap-4 hover:border-primary transition-colors cursor-pointer group">
                <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                  {getIcon(res.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className="text-sm font-bold text-gray-800">{res.title}</h4>
                    <span className="text-[10px] bg-secondary/10 text-secondary px-1.5 py-0.5 rounded font-black">
                      {res.match}% 일치
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 font-medium">{res.desc}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary transition-colors" />
              </Card>
            ))}
            {(!data.recommendations || data.recommendations.length === 0) && (
              <p className="text-center text-gray-400 text-sm py-10">추천 자료가 없습니다.</p>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" className="flex-1 py-4 border-gray-200">
            <Share2 className="w-4 h-4 mr-2" /> 공유하기
          </Button>
          <Button onClick={() => navigate('/dashboard')} className="flex-[2] py-4 shadow-lg shadow-blue-100">
            학습 완료 및 저장
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default Resources;
