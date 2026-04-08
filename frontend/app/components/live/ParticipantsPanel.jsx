import React from 'react';
import { Users, Hand, Mic, MicOff, UserX } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';

const ParticipantsPanel = ({ webinarId, session, isHost, onClose }) => {
  const { users, removeParticipant } = useData();
  const { currentUser } = useAuth();
  const participants = session?.participants || [];

  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user?.name || 'Unknown User';
  };

  const handleRemoveParticipant = (userId) => {
    if (isHost && userId !== currentUser.id) {
      removeParticipant(webinarId, userId);
    }
  };

  return (
    <div className="absolute right-0 top-0 bottom-0 w-80 bg-white dark:bg-slate-800 border-l border-gray-200 dark:border-slate-700 shadow-xl z-10">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
            Participants ({participants.length})
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
        >
          ×
        </button>
      </div>

      {/* Participants List */}
      <div className="overflow-y-auto h-full pb-20">
        {participants.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
            No participants yet
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {participants.map((participant) => {
              const userName = getUserName(participant.userId);
              const isCurrentUser = participant.userId === currentUser.id;
              
              return (
                <div
                  key={participant.userId}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                      {userName.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                        {userName}
                        {isCurrentUser && ' (You)'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        {new Date(participant.joinedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {participant.handRaised && (
                      <div className="p-1.5 rounded bg-yellow-100 dark:bg-yellow-900/30">
                        <Hand className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                      </div>
                    )}
                    {participant.isMuted ? (
                      <MicOff className="w-4 h-4 text-red-500" />
                    ) : (
                      <Mic className="w-4 h-4 text-green-500" />
                    )}
                    {isHost && !isCurrentUser && (
                      <button
                        onClick={() => handleRemoveParticipant(participant.userId)}
                        className="p-1.5 rounded hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                        title="Remove participant"
                      >
                        <UserX className="w-4 h-4 text-red-600 dark:text-red-400" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ParticipantsPanel;
