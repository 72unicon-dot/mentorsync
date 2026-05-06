import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Book, MessageSquare, Star, ChevronRight, Calendar as CalendarIcon, Clock, Plus, X } from 'lucide-react';
import Layout from '../components/Layout';
import Card from '../components/Card';
import { db } from '../firebase';
import { collection, query, where, getDocs, addDoc, Timestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { 
  format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, 
  startOfWeek, endOfWeek, isSameMonth, addMonths, subMonths 
} from 'date-fns';
import { ko } from 'date-fns/locale';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({ lectures: 0, sessions: 0, rating: 4.7 });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newSchedule, setNewSchedule] = useState({ title: '', time: '', type: 'lecture', location: '', course: '' });

  // Calendar Logic
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const safeToDate = (timestamp) => {
    if (!timestamp) return new Date();
    if (typeof timestamp.toDate === 'function') return timestamp.toDate();
    if (timestamp instanceof Date) return timestamp;
    if (timestamp?.seconds) return new Date(timestamp.seconds * 1000);
    return new Date(timestamp);
  };

  useEffect(() => {
    if (!user) return;

    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const lSnap = await getDocs(query(collection(db, 'lectures'), where('userId', '==', user.uid)));
        const mSnap = await getDocs(query(collection(db, 'mentorings'), where('userId', '==', user.uid)));
        const sSnap = await getDocs(query(collection(db, 'schedules'), where('userId', '==', user.uid)));
        
        setStats({
          lectures: lSnap.size,
          sessions: mSnap.size,
          rating: 4.7
        });

        const allActivities = [
          ...lSnap.docs.map(doc => ({ id: doc.id, ...doc.data(), type: 'lecture', source: 'history' })),
          ...mSnap.docs.map(doc => ({ id: doc.id, ...doc.data(), type: 'mentoring', source: 'history' })),
          ...sSnap.docs.map(doc => ({ id: doc.id, ...doc.data(), type: doc.data().type || 'lecture', source: 'planned' }))
        ];

        // Safe sorting using safeToDate
        setActivities(allActivities.sort((a, b) => {
          const dateA = safeToDate(a.createdAt).getTime();
          const dateB = safeToDate(b.createdAt).getTime();
          return dateB - dateA;
        }));
      } catch (err) {
        console.error('Data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);


  const handleAddSchedule = async (e) => {
    e.preventDefault();
    if (!user || !newSchedule.title) {
      alert('일정 제목을 입력해주세요.');
      return;
    }

    try {
      const scheduleDate = new Date(selectedDate);
      if (newSchedule.time) {
        const [hours, minutes] = newSchedule.time.split(':');
        scheduleDate.setHours(parseInt(hours), parseInt(minutes));
      }

      await addDoc(collection(db, 'schedules'), {
        userId: user.uid,
        title: newSchedule.title,
        type: newSchedule.type,
        location: newSchedule.location,
        course: newSchedule.course,
        createdAt: Timestamp.fromDate(scheduleDate),
        source: 'planned'
      });

      setShowModal(false);
      setNewSchedule({ title: '', time: '', type: 'lecture', location: '', course: '' });
      
      // Refresh without reload if possible, but for reliability:
      window.location.reload();
    } catch (err) {
      console.error('Schedule add error:', err);
      alert('일정 등록 중 오류가 발생했습니다: ' + err.message);
    }
  };

  const filteredActivities = activities.filter(act => {
    if (!act.createdAt) return false;
    const actDate = safeToDate(act.createdAt);
    return isSameDay(actDate, selectedDate);
  });

  return (
    <Layout title="안녕하세요, 김강사님 👋" subtitle="오늘도 효율적인 멘토링을 시작해 보세요">
      <div className="space-y-6 pb-20">
        {/* Full Grid Calendar */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-black text-gray-800">활동 캘린더</h2>
              <div className="flex items-center gap-1">
                <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-1 hover:bg-gray-100 rounded-full">
                  <ChevronRight className="w-4 h-4 rotate-180 text-gray-400" />
                </button>
                <span className="text-sm font-black text-primary">
                  {format(currentMonth, 'yyyy년 M월', { locale: ko })}
                </span>
                <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-1 hover:bg-gray-100 rounded-full">
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>
            <button 
              onClick={() => setShowModal(true)}
              className="w-8 h-8 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 hover:scale-110 transition-transform"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          
          <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100">
            {/* Weekday Labels */}
            <div className="grid grid-cols-7 mb-2">
              {['일', '월', '화', '수', '목', '금', '토'].map((day, i) => (
                <div key={i} className={`text-center text-[10px] font-black ${i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-400'}`}>
                  {day}
                </div>
              ))}
            </div>
            
            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-y-1">
              {calendarDays.map((date, i) => {
                const isSelected = isSameDay(date, selectedDate);
                const isToday = isSameDay(date, new Date());
                const isCurrentMonth = isSameMonth(date, monthStart);
                const hasActivity = activities.some(act => act.createdAt && isSameDay(safeToDate(act.createdAt), date));
                
                return (
                  <button
                    key={i}
                    onClick={() => setSelectedDate(date)}
                    className={`relative flex flex-col items-center justify-center h-12 rounded-xl transition-all ${
                      isSelected ? 'bg-primary text-white shadow-md' : 'hover:bg-gray-50'
                    } ${!isCurrentMonth ? 'opacity-20' : ''}`}
                  >
                    <span className={`text-sm font-black ${
                      !isSelected && isToday ? 'text-primary' : ''
                    }`}>
                      {format(date, 'd')}
                    </span>
                    {hasActivity && !isSelected && (
                      <div className={`absolute bottom-2 w-1 h-1 rounded-full ${isToday ? 'bg-primary' : 'bg-gray-300'}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="p-3 text-center space-y-1">
            <div className="text-xl font-black text-primary">{stats.lectures}</div>
            <div className="text-[10px] font-bold text-gray-400">이번 달 강의</div>
          </Card>
          <Card className="p-3 text-center space-y-1">
            <div className="text-xl font-black text-orange-500">{stats.sessions}</div>
            <div className="text-[10px] font-bold text-gray-400">멘토링 세션</div>
          </Card>
          <Card className="p-3 text-center space-y-1">
            <div className="text-xl font-black text-green-500">{stats.rating}</div>
            <div className="text-[10px] font-bold text-gray-400">평균 평점</div>
          </Card>
        </div>

        {/* Recent Activities Section */}
        <div className="space-y-3">
          <h2 className="text-sm font-black text-gray-500 px-1">실적 및 기록</h2>
          
          {loading ? (
            <div className="py-10 flex justify-center">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredActivities.length > 0 ? (
            <div className="space-y-3">
              {filteredActivities.map((act) => (
                <Card 
                  key={act.id} 
                  className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => navigate(act.type === 'lecture' ? `/resources` : `/summary`, { state: { analysis: act } })}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      act.type === 'lecture' ? 'bg-blue-50 text-primary' : 'bg-orange-50 text-orange-500'
                    }`}>
                      {act.type === 'lecture' ? <Book className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-black text-gray-800 line-clamp-1">{act.title || (act.type === 'lecture' ? '강의' : '멘토링')}</h4>
                        {act.source === 'planned' && (
                          <span className="text-[9px] font-bold bg-green-100 text-green-600 px-1.5 py-0.5 rounded">예정</span>
                        )}
                      </div>
                      <div className="flex flex-col gap-0.5 mt-1">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3 h-3 text-gray-400" />
                          <span className="text-[10px] font-bold text-gray-400">
                            {act.createdAt ? format(safeToDate(act.createdAt), 'HH:mm') : '--:--'}
                          </span>
                          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                            act.type === 'lecture' ? 'bg-blue-100 text-primary' : 'bg-orange-100 text-orange-500'
                          }`}>
                            {act.type === 'lecture' ? '강의' : '멘토링'}
                          </span>
                        </div>
                        {act.location && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] font-black text-gray-300 uppercase">장소:</span>
                            <span className="text-[10px] font-bold text-gray-500">{act.location}</span>
                          </div>
                        )}
                        {act.course && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] font-black text-gray-300 uppercase">과정:</span>
                            <span className="text-[10px] font-bold text-gray-500">{act.course}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300" />
                </Card>
              ))}
            </div>
          ) : (
            <Card 
              className="p-8 text-center bg-gray-50 border-dashed border-2 border-gray-200 hover:border-primary hover:bg-blue-50/30 transition-all cursor-pointer group"
              onClick={() => setShowModal(true)}
            >
              <div className="w-12 h-12 bg-gray-100 group-hover:bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3 transition-colors">
                <Plus className="w-6 h-6 text-gray-300 group-hover:text-primary" />
              </div>
              <p className="text-xs font-black text-gray-400 group-hover:text-primary mb-1">등록된 활동이나 일정이 없습니다.</p>
              <p className="text-[10px] font-bold text-gray-300">클릭하여 이 날짜에 새 일정을 추가하세요</p>
            </Card>
          )}
        </div>

        {/* Feature Navigation */}
        <div className="space-y-4 pt-4 border-t border-gray-100">
          <h2 className="text-sm font-black text-gray-500 px-1">주요 기능</h2>
          
          <Card 
            className="p-5 flex items-center justify-between hover:bg-gray-50 transition-all border-none shadow-sm"
            onClick={() => navigate('/lecture')}
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-primary">
                <Book className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-black text-gray-800">강의 내용 입력</h3>
                <p className="text-xs font-medium text-gray-400 mt-1">음성 녹음으로 강의 내용을 기록하고 자료를 추천받으세요</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </Card>

          <Card 
            className="p-5 flex items-center justify-between hover:bg-gray-50 transition-all border-none shadow-sm"
            onClick={() => navigate('/mentoring')}
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500">
                <MessageSquare className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-black text-gray-800">멘토링 기록 입력</h3>
                <p className="text-xs font-medium text-gray-400 mt-1">멘토링 세션을 녹음하고 AI가 자동으로 요약해 드립니다</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </Card>

          <Card 
            className="p-5 flex items-center justify-between hover:bg-gray-50 transition-all border-none shadow-sm"
            onClick={() => navigate('/feedback')}
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center text-green-600">
                <Star className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-black text-gray-800">피드백 및 평가</h3>
                <p className="text-xs font-medium text-gray-400 mt-1">강의 및 멘토링에 대한 피드백을 남기고 개선점을 확인하세요</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300" />
          </Card>
        </div>
      </div>

      {/* Add Schedule Modal - Moved to end and increased z-index */}
      {showModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-gray-800">일정 등록</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X className="w-6 h-6 text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleAddSchedule} className="space-y-4">
              <div className="p-3 bg-blue-50 rounded-2xl flex items-center gap-3 mb-2">
                <CalendarIcon className="w-5 h-5 text-primary" />
                <span className="text-sm font-black text-primary">
                  {format(selectedDate, 'yyyy년 M월 d일', { locale: ko })}
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">일정 제목</label>
                <input
                  autoFocus
                  type="text"
                  value={newSchedule.title}
                  onChange={(e) => setNewSchedule({ ...newSchedule, title: e.target.value })}
                  placeholder="예: AI 기초 강의 1차"
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">장소</label>
                <input
                  type="text"
                  value={newSchedule.location}
                  onChange={(e) => setNewSchedule({ ...newSchedule, location: e.target.value })}
                  placeholder="예: 강남 제1강의실"
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">교육 과정명</label>
                <input
                  type="text"
                  value={newSchedule.course}
                  onChange={(e) => setNewSchedule({ ...newSchedule, course: e.target.value })}
                  placeholder="예: 생성형 AI 전문가 과정"
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">시간</label>
                  <input
                    type="time"
                    value={newSchedule.time}
                    onChange={(e) => setNewSchedule({ ...newSchedule, time: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">유형</label>
                  <select
                    value={newSchedule.type}
                    onChange={(e) => setNewSchedule({ ...newSchedule, type: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all appearance-none"
                  >
                    <option value="lecture">강의</option>
                    <option value="mentoring">멘토링</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-lg shadow-blue-200 hover:scale-[1.02] active:scale-95 transition-all mt-4"
              >
                일정 추가하기
              </button>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Dashboard;
