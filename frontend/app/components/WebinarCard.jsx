import React from 'react';
import { useNavigate } from 'react-router';
import { Calendar, Clock, Users, MapPin, Tag, Radio, Video } from 'lucide-react';
import { formatDate, formatTime, calculateAvailableSeats } from '../utils/helpers';
import WishlistButton from './WishlistButton';
import ShareButton from './ShareButton';
import LiveBadge from './LiveBadge';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

const WebinarCard = ({ webinar }) => {
  const navigate = useNavigate();
  const { isUserRegistered } = useData();
  const { currentUser } = useAuth();
  const availableSeats = calculateAvailableSeats(webinar.seats, webinar.registeredCount);
  
  const isLive = webinar.status === 'live';
  const isRegistered = currentUser ? isUserRegistered(currentUser.id, webinar.id) : false;

  const handleJoinLive = (e) => {
    e.stopPropagation();
    navigate(`/user/live-webinar/${webinar.id}`);
  };

  const handleCardClick = () => {
    if (isLive) {
      navigate(`/user/live-webinar/${webinar.id}`);
    } else {
      navigate(`/webinar/${webinar.id}`);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className="group bg-white dark:bg-slate-800 rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border border-gray-100 dark:border-slate-700"
    >
      <div className="relative h-48 overflow-hidden rounded-t-xl">
        <img
          src={webinar.imageUrl}
          alt={webinar.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {isLive && (
          <div className="absolute inset-0 bg-gradient-to-t from-red-600/90 via-red-600/50 to-transparent flex items-end justify-center pb-4">
            <button
              onClick={handleJoinLive}
              className="px-6 py-2 bg-white text-red-600 rounded-lg font-bold hover:scale-105 transition-transform flex items-center gap-2 shadow-xl"
            >
              <Video className="w-5 h-5" />
              JOIN LIVE NOW
            </button>
          </div>
        )}
        <div className="absolute top-3 right-3 flex gap-2">
          {webinar.price === 0 ? (
            <span className="px-3 py-1 bg-green-500 text-white text-xs font-medium rounded-full">
              Free
            </span>
          ) : (
            <span className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-full">
              ${webinar.price}
            </span>
          )}
          <span className="px-3 py-1 bg-white/90 dark:bg-slate-900/90 text-gray-800 dark:text-gray-200 text-xs font-medium rounded-full">
            {webinar.level}
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-center gap-2 mb-2">
          <Tag className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">
            {webinar.category}
          </span>
          {isLive && (
            <div className="ml-auto flex items-center gap-1.5 px-2 py-1 rounded-full bg-red-100 dark:bg-red-900/30 animate-pulse">
              <Radio className="w-3 h-3 text-red-600 dark:text-red-400 fill-current" />
              <span className="text-xs font-bold text-red-600 dark:text-red-400">LIVE NOW</span>
            </div>
          )}
        </div>

        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {webinar.title}
        </h3>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
          {webinar.description}
        </p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(webinar.date)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Clock className="w-4 h-4" />
            <span>{formatTime(webinar.time)} ({webinar.duration} min)</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Users className="w-4 h-4" />
            <span>{availableSeats} seats available</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">
              {webinar.instructor.split(' ').map(n => n[0]).join('')}
            </div>
            <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
              {webinar.instructor}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <WishlistButton webinarId={webinar.id} size="sm" />
            <ShareButton webinar={webinar} size="sm" />
            {webinar.status === 'live' && <LiveBadge status="live" size="sm" />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WebinarCard;