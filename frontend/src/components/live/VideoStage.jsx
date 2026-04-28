import React, { useState, useEffect } from 'react';
import { Video, VideoOff, Mic, MicOff, Monitor } from 'lucide-react';

const VideoStage = ({ webinar, session, isHost }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Simulate speaking indicator
  useEffect(() => {
    const interval = setInterval(() => {
      setIsSpeaking(prev => !prev);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const hostControls = session?.hostControls || {};

  return (
    <div className="relative bg-slate-900 rounded-xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
      {/* Video Placeholder */}
      <div className="absolute inset-0 flex items-center justify-center">
        {hostControls.isCameraOn ? (
          <div className="relative w-full h-full bg-gradient-to-br from-blue-900/50 to-purple-900/50">
            {/* Simulated Video Background */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className={`w-32 h-32 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-4xl font-bold transition-all ${
                isSpeaking ? 'ring-4 ring-green-500 scale-110' : 'ring-2 ring-white/20'
              }`}>
                {webinar?.instructor?.split(' ').map(n => n[0]).join('')}
              </div>
            </div>
            
            {/* Speaking Indicator */}
            {isSpeaking && (
              <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500 animate-pulse">
                <div className="w-2 h-2 rounded-full bg-white"></div>
                <span className="text-sm font-medium text-white">Speaking</span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <VideoOff className="w-20 h-20 text-gray-500" />
            <p className="text-gray-400">Camera is off</p>
          </div>
        )}
      </div>

      {/* Screen Share Indicator */}
      {hostControls.isScreenSharing && (
        <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 shadow-lg">
          <Monitor className="w-4 h-4 text-white" />
          <span className="text-sm font-semibold text-white">Presenting</span>
        </div>
      )}

      {/* Host Name Tag */}
      <div className="absolute bottom-4 left-4 flex items-center gap-3 px-4 py-2 rounded-lg bg-black/60 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          {hostControls.isMuted ? (
            <MicOff className="w-4 h-4 text-red-400" />
          ) : (
            <Mic className="w-4 h-4 text-green-400" />
          )}
          <span className="text-white font-medium">{webinar?.instructor}</span>
          {isHost && (
            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-blue-600 text-white">
              Host
            </span>
          )}
        </div>
      </div>

      {/* Connection Quality Indicator */}
      <div className="absolute top-4 left-4 flex items-center gap-2">
        <div className="flex items-center gap-1 px-2 py-1 rounded bg-black/60 backdrop-blur-sm">
          <div className="w-1 h-3 bg-green-500 rounded"></div>
          <div className="w-1 h-4 bg-green-500 rounded"></div>
          <div className="w-1 h-5 bg-green-500 rounded"></div>
          <span className="text-xs text-white ml-1">HD</span>
        </div>
      </div>
    </div>
  );
};

export default VideoStage;
