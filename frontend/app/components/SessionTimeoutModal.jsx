import React from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import Modal from './Modal';

const SessionTimeoutModal = ({ isOpen, timeLeft, onExtend, onLogout }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <Modal isOpen={isOpen} onClose={onExtend} size="sm" showClose={false}>
      <div className="text-center">
        <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 text-amber-600 dark:text-amber-400" />
        </div>
        
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Session Expiring Soon
        </h2>
        
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          You've been inactive for a while. Your session will expire in:
        </p>
        
        <div className="bg-gray-50 dark:bg-slate-900 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-center gap-2 text-3xl font-bold text-amber-600 dark:text-amber-400">
            <Clock className="w-8 h-8" />
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={onLogout}
            className="flex-1 px-4 py-3 rounded-xl font-semibold border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-gray-700 dark:text-gray-300"
          >
            Logout Now
          </button>
          <button
            onClick={onExtend}
            className="flex-1 px-4 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg shadow-blue-600/30"
          >
            Stay Logged In
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default SessionTimeoutModal;
