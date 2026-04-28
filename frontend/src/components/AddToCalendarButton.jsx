import React, { useState } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import { downloadICS, getGoogleCalendarUrl, getOutlookCalendarUrl } from '../utils/calendarHelpers';
import { toast } from 'sonner';

const AddToCalendarButton = ({ webinar, variant = 'default' }) => {
  const [showMenu, setShowMenu] = useState(false);

  const handleDownloadICS = (e) => {
    e.preventDefault();
    e.stopPropagation();
    downloadICS(webinar);
    toast.success('Calendar file downloaded!');
    setShowMenu(false);
  };

  const handleGoogleCalendar = (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(getGoogleCalendarUrl(webinar), '_blank');
    setShowMenu(false);
  };

  const handleOutlookCalendar = (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(getOutlookCalendarUrl(webinar), '_blank');
    setShowMenu(false);
  };

  const buttonClass = variant === 'default'
    ? 'px-4 py-2 rounded-xl font-medium border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2'
    : 'px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 transition-all shadow-lg shadow-green-600/30 flex items-center gap-2';

  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setShowMenu(!showMenu);
        }}
        className={buttonClass}
      >
        <Calendar className="w-5 h-5" />
        <span>Add to Calendar</span>
        <ChevronDown className="w-4 h-4" />
      </button>

      {showMenu && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowMenu(false)}
          />
          <div className="absolute left-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 py-2 z-20">
            <button
              onClick={handleGoogleCalendar}
              className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-gray-700 dark:text-gray-300 flex items-center gap-3"
            >
              <Calendar className="w-5 h-5 text-blue-600" />
              <span>Google Calendar</span>
            </button>
            
            <button
              onClick={handleOutlookCalendar}
              className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-gray-700 dark:text-gray-300 flex items-center gap-3"
            >
              <Calendar className="w-5 h-5 text-blue-500" />
              <span>Outlook Calendar</span>
            </button>
            
            <div className="h-px bg-gray-200 dark:bg-slate-700 my-1" />
            
            <button
              onClick={handleDownloadICS}
              className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-gray-700 dark:text-gray-300 flex items-center gap-3"
            >
              <Calendar className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <span>Download .ics File</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AddToCalendarButton;