import React from 'react';
import { useNavigate } from 'react-router';
import { Video, Radio, Users, MessageCircle, BarChart3, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useData } from '../context/DataContext';
import { toast } from 'sonner';
import { canWebinarGoLive, formatTime, formatDate } from '../utils/helpers';

const LiveSessionQuickStart = () => {
  const navigate = useNavigate();
  const { webinars, startWebinar } = useData();
  
  // Get first upcoming webinar that can go live
  const upcomingWebinars = webinars.filter(w => w.status === 'upcoming');
  const readyWebinar = upcomingWebinars.find(w => canWebinarGoLive(w.date, w.time).canGoLive);
  const nextWebinar = upcomingWebinars[0]; // Fallback to show info about next webinar

  const handleQuickStart = () => {
    if (!readyWebinar) {
      if (nextWebinar) {
        const liveCheck = canWebinarGoLive(nextWebinar.date, nextWebinar.time);
        toast.error(`Cannot start yet: Scheduled for ${formatDate(nextWebinar.date)} at ${formatTime(nextWebinar.time)}. Time remaining: ${liveCheck.timeUntil}`);
      } else {
        toast.error('No upcoming webinars available');
      }
      return;
    }
    
    console.log('🚀 Starting live session for:', readyWebinar.title, 'ID:', readyWebinar.id);
    
    // Start the session
    startWebinar(readyWebinar.id);
    
    console.log('✅ Session started! Webinar status should now be "live"');
    
    toast.success(`Started live session: ${readyWebinar.title}`);
    
    // Navigate to live session
    navigate(`/live-session/${readyWebinar.id}`);
  };

  const liveWebinars = webinars.filter(w => w.status === 'live');

  return (
    <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl p-6 text-white">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold mb-2">🎥 Live Webinar Hosting</h2>
          <p className="text-blue-100">
            Start broadcasting your webinars with professional hosting controls
          </p>
        </div>
        <Radio className="w-8 h-8 text-blue-100 animate-pulse" />
      </div>

      {liveWebinars.length > 0 ? (
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 mb-4">
          <h3 className="font-semibold mb-2">🔴 Active Live Sessions</h3>
          {liveWebinars.map(webinar => (
            <div key={webinar.id} className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium">{webinar.title}</p>
                <p className="text-sm text-blue-100">{webinar.instructor}</p>
              </div>
              <button
                onClick={() => navigate(`/live-session/${webinar.id}`)}
                className="px-4 py-2 rounded-lg bg-white text-blue-600 hover:bg-blue-50 font-medium transition-colors"
              >
                Join Session
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <Users className="w-6 h-6 mb-2" />
            <h3 className="font-semibold mb-1">Interactive Sessions</h3>
            <p className="text-sm text-blue-100">Host live video sessions with real-time participant management</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <MessageCircle className="w-6 h-6 mb-2" />
            <h3 className="font-semibold mb-1">Live Chat</h3>
            <p className="text-sm text-blue-100">Engage with participants through instant messaging</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <BarChart3 className="w-6 h-6 mb-2" />
            <h3 className="font-semibold mb-1">Real-time Polls</h3>
            <p className="text-sm text-blue-100">Create polls and get instant feedback from attendees</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <CheckCircle className="w-6 h-6 mb-2" />
            <h3 className="font-semibold mb-1">Host Controls</h3>
            <p className="text-sm text-blue-100">Full control over audio, video, and screen sharing</p>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        {readyWebinar ? (
          <button
            onClick={handleQuickStart}
            className="flex-1 px-6 py-3 rounded-lg bg-white text-blue-600 hover:bg-blue-50 font-semibold transition-colors shadow-lg flex items-center justify-center gap-2"
          >
            <Video className="w-5 h-5" />
            Quick Start: {readyWebinar.title}
          </button>
        ) : nextWebinar ? (
          <div className="flex-1">
            <div className="px-6 py-3 rounded-lg bg-white/20 text-white font-semibold flex items-center justify-center gap-2 mb-2">
              <Clock className="w-5 h-5" />
              Next webinar not ready yet
            </div>
            <p className="text-xs text-blue-100 text-center">
              {nextWebinar.title} - {formatDate(nextWebinar.date)} at {formatTime(nextWebinar.time)}
              <br />
              (Can start 15 min before scheduled time)
            </p>
          </div>
        ) : (
          <div className="flex-1 px-6 py-3 rounded-lg bg-white/20 text-white font-semibold flex items-center justify-center gap-2">
            <AlertCircle className="w-5 h-5" />
            No upcoming webinars
          </div>
        )}
        <button
          onClick={() => navigate('/admin/webinars')}
          className="px-6 py-3 rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-sm font-semibold transition-colors border border-white/30"
        >
          Manage All Webinars
        </button>
      </div>

      <div className="mt-4 pt-4 border-t border-white/20">
        <p className="text-sm text-blue-100">
          💡 <strong>Tip:</strong> Go to "Manage Webinars" and click the <Video className="w-4 h-4 inline mx-1" /> icon next to any upcoming webinar to start a live session.
        </p>
      </div>
    </div>
  );
};

export default LiveSessionQuickStart;