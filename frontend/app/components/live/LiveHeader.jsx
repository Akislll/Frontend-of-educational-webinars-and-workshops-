import React from 'react';
import { Radio, Users } from 'lucide-react';
import Timer from './Timer';

const LiveHeader = ({ webinar, session }) => {
  const participantCount = session?.participants?.length || 0;

  return (
    <div className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
              {webinar?.title}
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {webinar?.instructor}
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-100 dark:bg-red-900/30 animate-pulse">
            <Radio className="w-4 h-4 text-red-600 dark:text-red-400 fill-current" />
            <span className="text-sm font-semibold text-red-600 dark:text-red-400">
              LIVE
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Timer startedAt={session?.startedAt} />
          
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
            <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              {participantCount}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveHeader;
