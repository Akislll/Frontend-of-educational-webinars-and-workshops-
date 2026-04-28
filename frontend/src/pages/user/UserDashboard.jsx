import { Link, useNavigate } from 'react-router';
import { Calendar, Video, Award, TrendingUp, Radio, GraduationCap, MessageSquare } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import UserLayout from '../../layouts/UserLayout';
import WebinarCard from '../../components/WebinarCard';
import ExamCard from '../../components/ExamCard';
import LiveStatusDebug from '../../components/LiveStatusDebug';

const UserDashboard = () => {
  const { webinars, registrations, exams, examResults, feedbacks } = useData();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const myRegistrations = registrations.filter(r => r.userId === currentUser.id);
  const registeredWebinars = webinars.filter(w =>
    myRegistrations.some(r => r.webinarId === w.id)
  );
  
  // Get user's registered webinar IDs
  const registeredWebinarIds = myRegistrations.map(r => r.webinarId);
  
  // Get exams for registered webinars
  const availableExams = exams.filter(exam => 
    registeredWebinarIds.includes(exam.webinarId)
  );
  
  // Get user's exam results
  const myExamResults = examResults.filter(r => r.userId === currentUser.id);
  const passedExams = myExamResults.filter(r => r.passed);
  
  // Get user's feedback count
  const myFeedbacks = feedbacks.filter(f => f.userId === currentUser.id);
  
  // CRITICAL: Filter for ALL live webinars (not just registered ones)
  const liveWebinars = webinars.filter(w => w.status === 'live');
  
  const myLiveWebinars = liveWebinars.filter(w =>
    myRegistrations.some(r => r.webinarId === w.id)
  );
  const upcomingWebinars = webinars.filter(w =>
    !myRegistrations.some(r => r.webinarId === w.id)
  ).slice(0, 3);

  // Enhanced Debug logging
  console.log('🎯 USER DASHBOARD DEBUG:');
  console.log('All webinars:', webinars.length);
  console.log('Live webinars found:', liveWebinars.length);
  console.table(liveWebinars.map(w => ({ 
    id: w.id, 
    title: w.title, 
    status: w.status,
    instructor: w.instructor 
  })));
  console.log('All webinar statuses:');
  console.table(webinars.map(w => ({ id: w.id, title: w.title, status: w.status })));

  const stats = [
    {
      icon: Calendar,
      label: 'Registered Webinars',
      value: myRegistrations.length,
      color: 'from-blue-600 to-blue-400'
    },
    {
      icon: Video,
      label: 'Completed',
      value: 0,
      color: 'from-green-600 to-green-400'
    },
    {
      icon: Award,
      label: 'Certificates',
      value: passedExams.length,
      color: 'from-purple-600 to-purple-400'
    },
    {
      icon: TrendingUp,
      label: 'Learning Hours',
      value: myRegistrations.length * 2,
      color: 'from-pink-600 to-pink-400'
    }
  ];

  return (
    <UserLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Welcome back, {currentUser.name}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Continue your learning journey
          </p>
        </div>

        {/* Live Webinars Alert - Show ALL live webinars */}
        {liveWebinars.length > 0 && (
          <div className="bg-gradient-to-br from-red-600 to-pink-600 rounded-xl p-6 text-white shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <Radio className="w-8 h-8 fill-current animate-pulse" />
              <div>
                <h2 className="text-2xl font-bold">🔴 {liveWebinars.length} Webinar{liveWebinars.length > 1 ? 's' : ''} LIVE NOW!</h2>
                <p className="text-white/90">Join active sessions happening right now</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {liveWebinars.map(webinar => (
                <div key={webinar.id} className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/30">
                  <h3 className="font-bold mb-2">{webinar.title}</h3>
                  <p className="text-sm text-white/80 mb-3">{webinar.instructor}</p>
                  <button
                    onClick={() => navigate(`/webinar/${webinar.id}`)}
                    className="w-full py-2 px-4 rounded-lg bg-white text-red-600 hover:bg-gray-100 font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    <Video className="w-4 h-4" />
                    {myRegistrations.some(r => r.webinarId === webinar.id) ? 'Join Now' : 'View & Register'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-gray-200 dark:border-slate-700"
            >
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} w-fit mb-4`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {stat.value}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {registeredWebinars.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                My Upcoming Webinars
              </h2>
              <Link
                to="/user/registrations"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {registeredWebinars.slice(0, 3).map(webinar => (
                <WebinarCard key={webinar.id} webinar={webinar} />
              ))}
            </div>
          </div>
        )}

        {myLiveWebinars.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                Live Webinars
              </h2>
              <Link
                to="/user/registrations"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myLiveWebinars.map(webinar => (
                <WebinarCard key={webinar.id} webinar={webinar} />
              ))}
            </div>
          </div>
        )}

        {/* Available Exams Section */}
        {availableExams.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                  Available Exams
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Test your knowledge and earn certificates
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <GraduationCap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span className="text-gray-600 dark:text-gray-400">
                  {passedExams.length} Passed
                </span>
              </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableExams.slice(0, 6).map(exam => {
                const examWebinar = webinars.find(w => String(w.id) === String(exam.webinarId));
                const result = myExamResults.find(r => String(r.examId) === String(exam.id));
                return (
                  <ExamCard 
                    key={exam.id} 
                    exam={exam} 
                    webinar={examWebinar}
                    result={result}
                  />
                );
              })}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
            Recommended for You
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingWebinars.map(webinar => (
              <WebinarCard key={webinar.id} webinar={webinar} />
            ))}
          </div>
        </div>
      </div>
    </UserLayout>
  );
};

export default UserDashboard;