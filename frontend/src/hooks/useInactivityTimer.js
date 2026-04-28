import { useEffect, useRef, useState } from 'react';

export const useInactivityTimer = (timeout = 30 * 60 * 1000, warningTime = 5 * 60 * 1000) => {
  // timeout: 30 minutes default
  // warningTime: show warning 5 minutes before logout
  
  const [showWarning, setShowWarning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(warningTime / 1000);
  const timeoutRef = useRef(null);
  const warningTimeoutRef = useRef(null);
  const intervalRef = useRef(null);

  const resetTimer = () => {
    // Clear existing timers
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    setShowWarning(false);
    setTimeLeft(warningTime / 1000);

    // Set warning timer
    warningTimeoutRef.current = setTimeout(() => {
      setShowWarning(true);
      
      // Start countdown
      let remaining = warningTime / 1000;
      intervalRef.current = setInterval(() => {
        remaining -= 1;
        setTimeLeft(remaining);
        
        if (remaining <= 0) {
          clearInterval(intervalRef.current);
        }
      }, 1000);
    }, timeout - warningTime);

    // Set logout timer
    timeoutRef.current = setTimeout(() => {
      handleLogout();
    }, timeout);
  };

  const handleLogout = () => {
    // Dispatch custom event for logout
    window.dispatchEvent(new CustomEvent('inactivity-logout'));
  };

  const handleActivity = () => {
    if (!showWarning) {
      resetTimer();
    }
  };

  const extendSession = () => {
    resetTimer();
  };

  useEffect(() => {
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    
    events.forEach(event => {
      document.addEventListener(event, handleActivity);
    });

    resetTimer();

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity);
      });
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return {
    showWarning,
    timeLeft,
    extendSession,
    handleLogout
  };
};
