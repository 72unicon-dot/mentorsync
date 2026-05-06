import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MessageSquare, Send, CheckCircle, Loader2 } from 'lucide-react';
import Layout from '../components/Layout';
import Button from '../components/Button';
import Card from '../components/Card';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

const Feedback = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const tags = ["유익한 정보", "명확한 설명", "동기부여", "실무 중심", "체계적임", "친절함"];

  const toggleTag = (tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      alert('평점을 선택해 주세요.');
      return;
    }
    
    setIsProcessing(true);
    try {
      await addDoc(collection(db, 'feedbacks'), {
        userId: user?.uid || 'anonymous',
        rating,
        tags: selectedTags,
        feedback,
        createdAt: serverTimestamp()
      });
      setIsSubmitted(true);
    } catch (err) {
      console.error(err);
      alert('피드백 저장 실패: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isSubmitted) {
    return (
      <Layout title="제출 완료">
        <div className="flex flex-col items-center justify-center h-[60vh] space-y-6 text-center">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center animate-bounce">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-gray-800">피드백이 전달되었습니다!</h3>
            <p className="text-sm text-gray-500 font-medium">멘토링 발전을 위해 소중하게 사용하겠습니다.</p>
          </div>
          <Button onClick={() => navigate('/dashboard')} className="w-full max-w-xs py-4 shadow-xl shadow-blue-100">
            홈으로 돌아가기
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="피드백 및 평가" backAction={() => navigate('/dashboard')}>
      <div className="space-y-8 pb-10">
        {/* Rating Section */}
        <div className="text-center space-y-4">
          <h3 className="text-lg font-black text-gray-800">오늘의 멘토링은 어떠셨나요?</h3>
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                className="transition-transform duration-200 hover:scale-110"
              >
                <Star 
                  className={`w-10 h-10 ${
                    (hover || rating) >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'
                  } transition-colors duration-200`}
                />
              </button>
            ))}
          </div>
          <p className="text-sm font-bold text-gray-400">
            {rating > 0 ? `${rating}점을 주셨습니다!` : '별을 클릭하여 평가해 주세요'}
          </p>
        </div>

        {/* Tags Section */}
        <div className="space-y-3">
          <h4 className="text-sm font-black text-gray-700 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-primary rounded-full" />
            어떤 점이 좋았나요? (중복 선택)
          </h4>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-4 py-2 rounded-full text-sm font-bold border transition-all duration-200 ${
                  selectedTags.includes(tag)
                  ? 'bg-primary border-primary text-white shadow-md shadow-blue-100 scale-105'
                  : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Detailed Feedback */}
        <div className="space-y-3">
          <h4 className="text-sm font-black text-gray-700 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-secondary rounded-full" />
            더 하고 싶은 말씀이 있다면?
          </h4>
          <div className="relative">
            <textarea
              rows="4"
              placeholder="자유롭게 의견을 남겨주세요..."
              className="input-field p-4 pt-10 resize-none h-32 leading-relaxed"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
            <MessageSquare className="absolute top-4 left-4 w-4 h-4 text-gray-300" />
          </div>
        </div>

        <Button 
          onClick={handleSubmit} 
          disabled={rating === 0 || isProcessing}
          className={`w-full py-4 text-lg shadow-xl shadow-blue-100 ${rating === 0 || isProcessing ? 'opacity-50 pointer-events-none' : ''}`}
        >
          {isProcessing ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Send className="w-5 h-5 mr-2" />}
          피드백 제출하기
        </Button>
      </div>
    </Layout>
  );
};

export default Feedback;
