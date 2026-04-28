import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { 
  Video, 
  Radio, 
  Users, 
  MessageSquare, 
  ThumbsUp, 
  Share2, 
  Volume2, 
  VolumeX,
  Maximize,
  Settings,
  ArrowLeft,
  Clock,
  AlertCircle
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/useToast';
import UserLayout from '../../layouts/UserLayout';
import { formatTime, formatDate } from '../../utils/helpers';

const LiveWebinarViewer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { webinars, registrations } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      user: 'System',
      text: 'Welcome to the live webinar! Feel free to ask questions in the chat.',
      timestamp: new Date().toISOString(),
      isSystem: true
    }
  ]);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const [hasJoined, setHasJoined] = useState(false);

  // Get webinar data
  const webinar = webinars.find(w => String(w.id) === String(id));
  
  // Check if user is registered
  const isRegistered = registrations.some(
    r => String(r.webinarId) === String(id) && r.userId === currentUser?.id
  );

  // Simulate viewer count
  useEffect(() => {
    if (webinar?.status === 'live') {
      const baseCount = Math.floor(Math.random() * 50) + 20;
      setViewerCount(baseCount);
      
      const interval = setInterval(() => {
        setViewerCount(prev => {
          const change = Math.floor(Math.random() * 5) - 2;
          return Math.max(10, prev + change);
        });
      }, 10000);
      
      return () => clearInterval(interval);
    }
  }, [webinar]);

  // Auto-join if registered
  useEffect(() => {
    if (webinar?.status === 'live' && isRegistered) {
      setHasJoined(true);
      console.log('✅ User auto-joined live webinar:', webinar.title);
    }
  }, [webinar, isRegistered]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newMessage = {
      id: Date.now(),
      user: currentUser?.name || 'Anonymous',
      text: message,
      timestamp: new Date().toISOString(),
      isSystem: false
    };

    setMessages(prev => [...prev, newMessage]);
    setMessage('');
    showToast('Message sent!', 'success');
  };

  const handleJoinWebinar = () => {
    if (!isRegistered) {
      showToast('Please register for this webinar first', 'error');
      navigate(`/webinar/${id}`);
      return;
    }
    setHasJoined(true);
    showToast('Successfully joined the live session!', 'success');
  };

  const handleShareLive = () => {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl);
    showToast('Live session link copied to clipboard!', 'success');
  };

  // Check if webinar exists
  if (!webinar) {
    return (
      <UserLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Webinar Not Found
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              The webinar you're looking for doesn't exist.
            </p>
            <button
              onClick={() => navigate('/user/browse')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Browse Webinars
            </button>
          </div>
        </div>
      </UserLayout>
    );
  }

  // Check if webinar is actually live
  if (webinar.status !== 'live') {
    return (
      <UserLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Clock className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Webinar Not Live
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-2">
              <strong>{webinar.title}</strong> is not currently live.
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Scheduled for: {formatDate(webinar.date)} at {formatTime(webinar.time)}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => navigate(`/webinar/${id}`)}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                View Webinar Details
              </button>
              <button
                onClick={() => navigate('/user/browse')}
                className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Browse Other Webinars
              </button>
            </div>
          </div>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      {/* Back Navigation */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/user/browse')}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Browse
        </button>
      </div>

      {/* Live Indicator Badge */}
      <div className="bg-gradient-to-r from-red-500 to-pink-600 text-white px-6 py-3 rounded-xl mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 fill-current animate-pulse" />
            <span className="font-bold text-lg">LIVE NOW</span>
          </div>
          <div className="h-6 w-px bg-white/30"></div>
          <h1 className="text-xl font-bold">{webinar.title}</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
            <Users className="w-4 h-4" />
            <span className="text-sm font-semibold">{viewerCount} viewing</span>
          </div>
          <button
            onClick={handleShareLive}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span className="text-sm font-semibold">Share</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video Player Section */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden">
            {/* Video Player */}
            <div className="relative bg-gray-900 aspect-video">
              {!hasJoined ? (
                // Join Screen
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-900 to-purple-900">
                  <div className="text-center p-8">
                    <Radio className="w-20 h-20 text-white mx-auto mb-6 animate-pulse" />
                    <h2 className="text-3xl font-bold text-white mb-4">
                      Live Session in Progress
                    </h2>
                    <p className="text-blue-200 mb-6 max-w-md mx-auto">
                      {webinar.title} is live now with {viewerCount} participants
                    </p>
                    {isRegistered ? (
                      <button
                        onClick={handleJoinWebinar}
                        className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-xl flex items-center gap-3 mx-auto"
                      >
                        <Video className="w-6 h-6" />
                        Join Live Session
                      </button>
                    ) : (
                      <div>
                        <p className="text-yellow-300 mb-4">
                          You need to register for this webinar first
                        </p>
                        <button
                          onClick={() => navigate(`/webinar/${id}`)}
                          className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all"
                        >
                          Register Now
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // Active Live Stream
                <>
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                    <div className="text-center">
                      <Video className="w-24 h-24 text-blue-500 mx-auto mb-4 animate-pulse" />
                      <p className="text-white text-lg font-semibold">Live Stream Active</p>
                      <p className="text-gray-400 text-sm mt-2">Instructor: {webinar.instructor}</p>
                    </div>
                  </div>
                  
                  {/* Video Controls */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setIsMuted(!isMuted)}
                          className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
                        >
                          {isMuted ? (
                            <VolumeX className="w-5 h-5 text-white" />
                          ) : (
                            <Volume2 className="w-5 h-5 text-white" />
                          )}
                        </button>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 bg-red-600 px-3 py-1 rounded-full">
                          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                          <span className="text-white text-xs font-semibold">LIVE</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors">
                          <Settings className="w-5 h-5 text-white" />
                        </button>
                        <button
                          onClick={() => setIsFullscreen(!isFullscreen)}
                          className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
                        >
                          <Maximize className="w-5 h-5 text-white" />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Webinar Info */}
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {webinar.title}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Instructor: <span className="font-semibold">{webinar.instructor}</span>
                  </p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                  <ThumbsUp className="w-4 h-4" />
                  <span className="font-semibold">Like</span>
                </button>
              </div>
              
              <div className="p-4 bg-gray-50 dark:bg-slate-700 rounded-lg">
                <p className="text-gray-700 dark:text-gray-300">
                  {webinar.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Live Chat Section */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden h-full flex flex-col" style={{ maxHeight: '700px' }}>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h3 className="font-bold text-gray-900 dark:text-white">Live Chat</h3>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Users className="w-4 h-4" />
                  <span>{viewerCount}</span>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`${
                    msg.isSystem
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-3 rounded'
                      : 'bg-gray-50 dark:bg-slate-700 p-3 rounded-lg'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-sm font-semibold ${
                      msg.isSystem 
                        ? 'text-blue-600 dark:text-blue-400' 
                        : 'text-gray-900 dark:text-white'
                    }`}>
                      {msg.user}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(msg.timestamp).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {msg.text}
                  </p>
                </div>
              ))}
            </div>

            {/* Chat Input */}
            {hasJoined && (
              <div className="p-4 border-t border-gray-200 dark:border-slate-700">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                  >
                    Send
                  </button>
                </form>
              </div>
            )}
            
            {!hasJoined && (
              <div className="p-4 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-700">
                <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                  Join the session to participate in the chat
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </UserLayout>
  );
};

export default LiveWebinarViewer;