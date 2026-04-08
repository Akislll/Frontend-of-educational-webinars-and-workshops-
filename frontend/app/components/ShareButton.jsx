import React, { useState } from 'react';
import { Share2, Facebook, Twitter, Linkedin, Link as LinkIcon, Check } from 'lucide-react';
import { toast } from 'sonner';

const ShareButton = ({ webinar, size = 'md' }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!webinar) {
    console.error('ShareButton: webinar prop is required');
    return null;
  }

  const url = `${window.location.origin}/webinar/${webinar.id}`;
  const title = webinar.title;

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const handleCopyLink = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => {
        setCopied(false);
        setShowMenu(false);
      }, 2000);
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  const handleShare = (platform) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
    };

    window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    setShowMenu(false);
  };

  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setShowMenu(!showMenu);
        }}
        className={`${sizeClasses[size]} rounded-full flex items-center justify-center bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-600 transition-all`}
        title="Share webinar"
      >
        <Share2 className={iconSizes[size]} />
      </button>

      {showMenu && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowMenu(false)}
          />
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 py-2 z-20">
            <button
              onClick={handleCopyLink}
              className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-gray-700 dark:text-gray-300"
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5 text-green-600" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <LinkIcon className="w-5 h-5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
            
            <div className="h-px bg-gray-200 dark:bg-slate-700 my-1" />
            
            <button
              onClick={handleShare('facebook')}
              className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-gray-700 dark:text-gray-300"
            >
              <Facebook className="w-5 h-5" />
              <span>Facebook</span>
            </button>
            
            <button
              onClick={handleShare('twitter')}
              className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-gray-700 dark:text-gray-300"
            >
              <Twitter className="w-5 h-5" />
              <span>Twitter</span>
            </button>
            
            <button
              onClick={handleShare('linkedin')}
              className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-gray-700 dark:text-gray-300"
            >
              <Linkedin className="w-5 h-5" />
              <span>LinkedIn</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ShareButton;