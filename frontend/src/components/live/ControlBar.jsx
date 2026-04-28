import React from 'react';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Monitor, 
  MonitorOff,
  Users,
  MessageCircle,
  BarChart3,
  Hand,
  PhoneOff,
  MessageSquareOff,
  Settings
} from 'lucide-react';

const ControlBar = ({ 
  isHost, 
  session, 
  onToggleMute, 
  onToggleCamera, 
  onToggleScreenShare,
  onToggleParticipants,
  onToggleChat,
  onTogglePoll,
  onToggleHandRaise,
  onToggleChatEnabled,
  onLeave,
  onEndSession,
  handRaised
}) => {
  const hostControls = session?.hostControls || {};
  const chatEnabled = session?.chatEnabled !== false;

  return (
    <div className="bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left Controls - Only show for host */}
        <div className="flex items-center gap-2">
          {isHost && (
            <>
              {/* Mute/Unmute */}
              <button
                onClick={onToggleMute}
                className={`p-3 rounded-lg transition-all ${
                  hostControls.isMuted
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300'
                }`}
                title={hostControls.isMuted ? 'Unmute' : 'Mute'}
              >
                {hostControls.isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              {/* Camera On/Off */}
              <button
                onClick={onToggleCamera}
                className={`p-3 rounded-lg transition-all ${
                  !hostControls.isCameraOn
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300'
                }`}
                title={hostControls.isCameraOn ? 'Turn off camera' : 'Turn on camera'}
              >
                {hostControls.isCameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>

              {/* Screen Share */}
              <button
                onClick={onToggleScreenShare}
                className={`p-3 rounded-lg transition-all ${
                  hostControls.isScreenSharing
                    ? 'bg-blue-600 hover:bg-blue-700 text-white ring-2 ring-blue-400'
                    : 'bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300'
                }`}
                title={hostControls.isScreenSharing ? 'Stop sharing screen' : 'Share screen'}
              >
                {hostControls.isScreenSharing ? (
                  <MonitorOff className="w-5 h-5" />
                ) : (
                  <Monitor className="w-5 h-5" />
                )}
              </button>
            </>
          )}
          
          {!isHost && (
            <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <Video className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                Viewing: {hostControls.isCameraOn ? 'Camera On' : 'Camera Off'}
                {hostControls.isScreenSharing && ' • Screen Sharing'}
              </span>
            </div>
          )}
        </div>

        {/* Center Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleParticipants}
            className="p-3 rounded-lg bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300 transition-all"
            title="Participants"
          >
            <Users className="w-5 h-5" />
          </button>

          <button
            onClick={onToggleChat}
            className="p-3 rounded-lg bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300 transition-all"
            title="Chat"
          >
            <MessageCircle className="w-5 h-5" />
          </button>

          <button
            onClick={onTogglePoll}
            className="p-3 rounded-lg bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300 transition-all"
            title="Polls"
          >
            <BarChart3 className="w-5 h-5" />
          </button>

          {!isHost && (
            <button
              onClick={onToggleHandRaise}
              className={`p-3 rounded-lg transition-all ${
                handRaised
                  ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                  : 'bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300'
              }`}
              title={handRaised ? 'Lower hand' : 'Raise hand'}
            >
              <Hand className="w-5 h-5" />
            </button>
          )}

          {isHost && (
            <button
              onClick={onToggleChatEnabled}
              className={`p-3 rounded-lg transition-all ${
                chatEnabled
                  ? 'bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300'
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
              title={chatEnabled ? 'Disable chat' : 'Enable chat'}
            >
              {chatEnabled ? <MessageCircle className="w-5 h-5" /> : <MessageSquareOff className="w-5 h-5" />}
            </button>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {isHost ? (
            <button
              onClick={onEndSession}
              className="px-6 py-3 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium transition-all shadow-lg shadow-red-600/30"
            >
              End Session
            </button>
          ) : (
            <button
              onClick={onLeave}
              className="px-6 py-3 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium transition-all flex items-center gap-2"
            >
              <PhoneOff className="w-5 h-5" />
              Leave
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ControlBar;