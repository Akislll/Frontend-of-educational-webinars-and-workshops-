import { useState, useEffect } from 'react';

export const useWishlist = (userId) => {
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem(`eduweb-wishlist-${userId}`);
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    if (userId) {
      localStorage.setItem(`eduweb-wishlist-${userId}`, JSON.stringify(wishlist));
    }
  }, [wishlist, userId]);

  const addToWishlist = (webinarId) => {
    if (!wishlist.includes(webinarId)) {
      setWishlist(prev => [...prev, webinarId]);
      return true;
    }
    return false;
  };

  const removeFromWishlist = (webinarId) => {
    setWishlist(prev => prev.filter(id => id !== webinarId));
  };

  const isInWishlist = (webinarId) => {
    return wishlist.includes(webinarId);
  };

  const toggleWishlist = (webinarId) => {
    if (isInWishlist(webinarId)) {
      removeFromWishlist(webinarId);
      return false;
    } else {
      addToWishlist(webinarId);
      return true;
    }
  };

  return {
    wishlist,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    toggleWishlist
  };
};
