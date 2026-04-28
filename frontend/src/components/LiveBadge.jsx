import React from 'react';
import { Radio } from 'lucide-react';

const LiveBadge = ({ status, size = 'md' }) => {
  if (status !== 'live') return null;

  const sizes = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  return (
    <div className={`${sizes[size]} bg-red-500 text-white rounded-full font-semibold flex items-center gap-1.5 shadow-lg animate-pulse`}>
      <Radio className="w-3 h-3 fill-current" />
      <span>LIVE</span>
    </div>
  );
};

export default LiveBadge;
