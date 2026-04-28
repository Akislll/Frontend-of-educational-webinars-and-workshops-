import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import { Lock, AlertCircle } from 'lucide-react';
import LiveHeader from '../components/live/LiveHeader';
import VideoStage from '../components/live/VideoStage';
import ControlBar from '../components/live/ControlBar';
import ChatPanel from '../components/live/ChatPanel';
import ParticipantsPanel from '../components/live/ParticipantsPanel';
import PollPanel from '../components/live/PollPanel';

const LiveSessionPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    getWebinarById, 
    getLiveSession, 
    joinSession, 
    leaveSession,
    endWebinar,
    toggleHandRaise,
    toggleChatEnabled,
    updateHostControls,
    isUserRegistered
  } = useData();
  const { currentUser, isAdmin } = useAuth();

  const webinarId = id;
  const webinar = getWebinarById(webinarId);
  const session = getLiveSession(webinarId);
  const [showChat, setShowChat] = useState(true);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showPoll, setShowPoll] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);

  const isHost = isAdmin;
  const isRegistered = isUserRegistered(currentUser.id, webinarId);
  const isLive = session?.isLive && webinar?.status === 'live';

  // Get current user's participant data
  const currentParticipant = session?.participants?.find(p => p.userId === currentUser.id);
  const handRaised = currentParticipant?.handRaised || false;

  // Auto-join session when component mounts
  useEffect(() => {
    if (isLive && !hasJoined && (isHost || isRegistered)) {
      joinSession(webinarId, currentUser.id);
      setHasJoined(true);
      toast.success('Joined live session');
    }
  }, [isLive, hasJoined, isHost, isRegistered]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (hasJoined && !isHost) {
        leaveSession(webinarId, currentUser.id);
      }
    };
  }, [hasJoined, isHost]);

  const handleToggleMute = () => {
    if (isHost) {
      updateHostControls(webinarId, {
        isMuted: !session.hostControls.isMuted
      });
    }
  };

  const handleToggleCamera = () => {
    if (isHost) {
      updateHostControls(webinarId, {
        isCameraOn: !session.hostControls.isCameraOn
      });
    }
  };

  const handleToggleScreenShare = () => {
    if (isHost) {
      updateHostControls(webinarId, {
        isScreenSharing: !session.hostControls.isScreenSharing
      });
    }
  };

  const handleToggleHandRaise = () => {
    if (!isHost) {
      toggleHandRaise(webinarId, currentUser.id);
    }
  };

  const handleToggleChatEnabled = () => {
    if (isHost) {
      toggleChatEnabled(webinarId);
      toast.success(session.chatEnabled ? 'Chat disabled' : 'Chat enabled');
    }
  };

  const handleLeave = () => {
    leaveSession(webinarId, currentUser.id);
    toast.success('Left session');
    navigate(isHost ? '/admin/dashboard' : '/user/dashboard');
  };

  const handleEndSession = () => {
    if (isHost) {
      endWebinar(webinarId);
      toast.success('Session ended');
      navigate('/admin/dashboard');
    }
  };

  // Check if user has access
  if (!webinar) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center p-4">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Webinar Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            This webinar does not exist
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!isLive) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <Lock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Session Not Started
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            This webinar session is not currently live. Please wait for the host to start the session.
          </p>
          <div className="p-4 rounded-lg bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
              {webinar.title}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Scheduled: {new Date(webinar.date + 'T' + webinar.time).toLocaleString()}
            </p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!isHost && !isRegistered) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center p-4">
        <div className="text-center">
          <Lock className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            You must be registered for this webinar to join the live session
          </p>
          <button
            onClick={() => navigate(`/webinar/${webinarId}`)}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            View Webinar Details
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col">
      {/* Header */}
      <LiveHeader webinar={webinar} session={session} />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video Stage */}
        <div className="flex-1 p-6 overflow-auto">
          <VideoStage webinar={webinar} session={session} isHost={isHost} />
        </div>

        {/* Right Panels */}
        <div className="relative">
          {showChat && !showParticipants && !showPoll && (
            <div className="w-80 h-full">
              <ChatPanel webinarId={webinarId} session={session} />
            </div>
          )}
          {showParticipants && (
            <ParticipantsPanel
              webinarId={webinarId}
              session={session}
              isHost={isHost}
              onClose={() => setShowParticipants(false)}
            />
          )}
          {showPoll && (
            <PollPanel
              webinarId={webinarId}
              isHost={isHost}
              onClose={() => setShowPoll(false)}
            />
          )}
        </div>
      </div>

      {/* Control Bar */}
      <ControlBar
        isHost={isHost}
        session={session}
        handRaised={handRaised}
        onToggleMute={handleToggleMute}
        onToggleCamera={handleToggleCamera}
        onToggleScreenShare={handleToggleScreenShare}
        onToggleParticipants={() => {
          setShowParticipants(!showParticipants);
          setShowPoll(false);
        }}
        onToggleChat={() => {
          setShowChat(!showChat);
          setShowParticipants(false);
          setShowPoll(false);
        }}
        onTogglePoll={() => {
          setShowPoll(!showPoll);
          setShowParticipants(false);
        }}
        onToggleHandRaise={handleToggleHandRaise}
        onToggleChatEnabled={handleToggleChatEnabled}
        onLeave={handleLeave}
        onEndSession={handleEndSession}
      />
    </div>
  );
};

export default LiveSessionPage;