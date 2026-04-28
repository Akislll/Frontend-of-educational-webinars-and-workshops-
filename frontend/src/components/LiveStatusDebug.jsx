import { useState } from 'react';
import { Radio, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

const LiveStatusDebug = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { webinars, liveSessions } = useData();
  const { currentUser, isAdmin } = useAuth();

  const liveWebinars = webinars.filter(w => w.status === 'live');
  const liveSessionsArray = Object.entries(liveSessions || {});

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 p-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg z-50"
        title="Debug Live Status"
      >
        <Radio className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 w-96 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-200 dark:border-slate-700 z-50 max-h-[600px] overflow-auto">
      <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-t-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5" />
            <h3 className="font-bold">Live Status Debug</h3>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white/80 hover:text-white"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Current User */}
        <div className="space-y-2">
          <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-500" />
            Current User
          </h4>
          <div className="pl-6 space-y-1 text-sm">
            <p className="text-gray-600 dark:text-gray-400">
              Name: <span className="font-medium text-gray-900 dark:text-gray-100">{currentUser?.name}</span>
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              Role: <span className="font-medium text-gray-900 dark:text-gray-100">{isAdmin ? 'Admin' : 'User'}</span>
            </p>
          </div>
        </div>

        {/* Total Webinars */}
        <div className="space-y-2">
          <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            {webinars.length > 0 ? (
              <CheckCircle className="w-4 h-4 text-green-500" />
            ) : (
              <AlertCircle className="w-4 h-4 text-yellow-500" />
            )}
            Total Webinars
          </h4>
          <div className="pl-6 text-sm">
            <p className="text-gray-600 dark:text-gray-400">
              Count: <span className="font-medium text-gray-900 dark:text-gray-100">{webinars.length}</span>
            </p>
          </div>
        </div>

        {/* Live Webinars */}
        <div className="space-y-2">
          <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            {liveWebinars.length > 0 ? (
              <CheckCircle className="w-4 h-4 text-green-500" />
            ) : (
              <XCircle className="w-4 h-4 text-red-500" />
            )}
            Live Webinars
          </h4>
          <div className="pl-6 space-y-2">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Count: <span className="font-medium text-gray-900 dark:text-gray-100">{liveWebinars.length}</span>
            </p>
            {liveWebinars.length > 0 ? (
              <div className="space-y-2">
                {liveWebinars.map(webinar => (
                  <div key={webinar.id} className="p-2 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                    <p className="text-xs font-medium text-gray-900 dark:text-gray-100">{webinar.title}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">ID: {webinar.id}</p>
                    <p className="text-xs text-green-600 dark:text-green-400">Status: {webinar.status}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                <p className="text-xs text-red-600 dark:text-red-400">
                  ❌ No live webinars found!
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Admin needs to start a session first.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Live Sessions (from Context) */}
        <div className="space-y-2">
          <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            {liveSessionsArray.length > 0 ? (
              <CheckCircle className="w-4 h-4 text-green-500" />
            ) : (
              <XCircle className="w-4 h-4 text-red-500" />
            )}
            Active Sessions
          </h4>
          <div className="pl-6 space-y-2">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Count: <span className="font-medium text-gray-900 dark:text-gray-100">{liveSessionsArray.length}</span>
            </p>
            {liveSessionsArray.length > 0 ? (
              <div className="space-y-2">
                {liveSessionsArray.map(([webinarId, session]) => (
                  <div key={webinarId} className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <p className="text-xs font-medium text-gray-900 dark:text-gray-100">
                      Webinar: {webinars.find(w => w.id === webinarId)?.title || webinarId}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Participants: {session.participants?.length || 0}
                    </p>
                    <p className="text-xs text-blue-600 dark:text-blue-400">
                      {session.isLive ? '✅ Live' : '❌ Not Live'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-2 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
                <p className="text-xs text-yellow-600 dark:text-yellow-400">
                  ⚠️ No active sessions
                </p>
              </div>
            )}
          </div>
        </div>

        {/* All Webinar Statuses */}
        <div className="space-y-2">
          <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-blue-500" />
            All Webinar Statuses
          </h4>
          <div className="pl-6 space-y-1 max-h-48 overflow-auto">
            {webinars.map(webinar => (
              <div key={webinar.id} className="text-xs p-1.5 rounded bg-gray-50 dark:bg-slate-700">
                <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
                  {webinar.title}
                </p>
                <p className={`${
                  webinar.status === 'live' 
                    ? 'text-green-600 dark:text-green-400' 
                    : 'text-gray-500 dark:text-gray-400'
                }`}>
                  Status: {webinar.status || 'undefined'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Instructions */}
        <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <p className="text-xs text-blue-900 dark:text-blue-100 font-medium mb-1">
            💡 How to Fix "No Live Webinars"
          </p>
          <ol className="text-xs text-blue-700 dark:text-blue-300 space-y-1 list-decimal list-inside">
            <li>Login as Admin</li>
            <li>Go to Dashboard</li>
            <li>Scroll to "Live Session Quick Start"</li>
            <li>Click "Start Live Session"</li>
            <li>Refresh this page</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default LiveStatusDebug;
