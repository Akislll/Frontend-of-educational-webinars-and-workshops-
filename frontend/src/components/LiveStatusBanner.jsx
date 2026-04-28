import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Radio, Video, AlertCircle } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

/**
 * ULTRA-PROMINENT LIVE STATUS BANNER
 * This banner will be IMPOSSIBLE to miss and appears on EVERY page for users
 */
const LiveStatusBanner = () => {
  const { webinars } = useData();
  const { currentUser, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [pulse, setPulse] = useState(true);

  // Filter for LIVE webinars
  const liveWebinars = webinars.filter(w => w.status === 'live');

  // Pulse animation effect
  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(prev => !prev);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Log to console for debugging
  useEffect(() => {
    console.log('🔴 LIVE STATUS BANNER CHECK:', {
      totalWebinars: webinars.length,
      liveWebinars: liveWebinars.length,
      isAdmin: isAdmin,
      currentUser: currentUser?.email,
      allWebinars: webinars.map(w => ({
        id: w.id,
        title: w.title,
        status: w.status
      })),
      liveWebinarDetails: liveWebinars.map(w => ({
        id: w.id,
        title: w.title,
        status: w.status
      }))
    });
  }, [webinars, liveWebinars, isAdmin, currentUser]);

  // Don't show to admins
  if (isAdmin) {
    return null;
  }

  // Don't show if no live webinars
  if (liveWebinars.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-red-600 via-pink-600 to-red-600 text-white shadow-2xl animate-pulse-slow">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className={`transition-transform duration-300 ${pulse ? 'scale-110' : 'scale-100'}`}>
              <Radio className="w-6 h-6 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold">
                  🔴 LIVE NOW!
                </span>
                <span className="text-sm font-medium bg-white/20 px-2 py-0.5 rounded-full">
                  {liveWebinars.length} {liveWebinars.length === 1 ? 'Webinar' : 'Webinars'}
                </span>
              </div>
              <p className="text-xs text-white/90">
                {liveWebinars.map(w => w.title).join(' • ')}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {liveWebinars.slice(0, 2).map(webinar => (
              <button
                key={webinar.id}
                onClick={() => navigate(`/user/live-webinar/${webinar.id}`)}
                className="px-4 py-2 rounded-lg bg-white text-red-600 hover:bg-gray-100 font-semibold transition-all hover:scale-105 flex items-center gap-2 text-sm"
              >
                <Video className="w-4 h-4" />
                Join {webinar.title.length > 20 ? webinar.title.substring(0, 20) + '...' : webinar.title}
              </button>
            ))}
            {liveWebinars.length > 2 && (
              <button
                onClick={() => navigate('/user/browse')}
                className="px-4 py-2 rounded-lg bg-white/20 text-white hover:bg-white/30 font-semibold transition-all text-sm"
              >
                +{liveWebinars.length - 2} more
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveStatusBanner;