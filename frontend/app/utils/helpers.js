export const formatDate = (dateInput) => {
  const date = new Date(dateInput);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatTime = (timeString) => {
  if (!timeString) return '';

  const parts = timeString.split(':');
  const hours = parseInt(parts[0], 10);
  const minutes = parts[1] ?? '00';

  const ampm = hours >= 12 ? 'PM' : 'AM';
  const formattedHour = hours % 12 || 12;
  return `${formattedHour}:${minutes} ${ampm}`;
};

export const formatDateTime = (date, time) => {
  return `${formatDate(date)} at ${formatTime(time)}`;
};

export const calculateAvailableSeats = (totalSeats, registeredCount) => {
  return Math.max(0, Number(totalSeats || 0) - Number(registeredCount || 0));
};

export const isWebinarFull = (totalSeats, registeredCount) => {
  return Number(registeredCount || 0) >= Number(totalSeats || 0);
};

export const normalizeWebinarStatus = (status) => {
  return (status || '').toString().trim().toLowerCase();
};

const parseDateOnly = (dateValue) => {
  if (!dateValue) return null;

  if (dateValue instanceof Date) return dateValue;

  const raw = String(dateValue);

  // supports "2026-04-07" and "2026-04-07T00:00:00"
  const datePart = raw.includes('T') ? raw.split('T')[0] : raw;
  const [year, month, day] = datePart.split('-').map(Number);

  if (!year || !month || !day) return null;

  return { year, month, day };
};

const parseTimeOnly = (timeValue) => {
  if (!timeValue) return null;

  const raw = String(timeValue).trim();

  // supports "20:29" and "20:29:00"
  const parts = raw.split(':');
  const hours = Number(parts[0]);
  const minutes = Number(parts[1] ?? 0);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;

  return { hours, minutes };
};

export const getWebinarDateTime = (webinarDate, webinarTime) => {
  const datePart = parseDateOnly(webinarDate);
  const timePart = parseTimeOnly(webinarTime);

  if (!datePart || !timePart) return null;

  return new Date(
    datePart.year,
    datePart.month - 1,
    datePart.day,
    timePart.hours,
    timePart.minutes,
    0,
    0
  );
};

export const getWebinarTimingState = (webinarDate, webinarTime, durationMinutes = 60, hostWindowMinutes = 15) => {
  try {
    const start = getWebinarDateTime(webinarDate, webinarTime);
    if (!start) {
      return {
        state: 'invalid',
        canHost: false,
        canJoin: false,
        reason: 'Invalid date/time'
      };
    }

    const now = new Date();
    const durationMs = Number(durationMinutes || 60) * 60 * 1000;
    const hostWindowMs = Number(hostWindowMinutes || 15) * 60 * 1000;

    const hostStart = new Date(start.getTime() - hostWindowMs);
    const end = new Date(start.getTime() + durationMs);

    if (now < hostStart) {
      const mins = Math.ceil((hostStart.getTime() - now.getTime()) / 60000);
      return {
        state: 'upcoming',
        canHost: false,
        canJoin: false,
        reason: `Can host in ${mins} minute${mins !== 1 ? 's' : ''}`,
        now,
        start,
        end,
        hostStart
      };
    }

    if (now >= hostStart && now < start) {
      return {
        state: 'ready',
        canHost: true,
        canJoin: false,
        reason: 'Within host window',
        now,
        start,
        end,
        hostStart
      };
    }

    if (now >= start && now <= end) {
      return {
        state: 'in_progress',
        canHost: true,
        canJoin: true,
        reason: 'Webinar time is active',
        now,
        start,
        end,
        hostStart
      };
    }

    return {
      state: 'completed',
      canHost: false,
      canJoin: false,
      reason: 'Webinar has ended',
      now,
      start,
      end,
      hostStart
    };
  } catch (error) {
    console.error('Error in getWebinarTimingState:', error);
    return {
      state: 'invalid',
      canHost: false,
      canJoin: false,
      reason: 'Invalid date/time'
    };
  }
};

export const canWebinarGoLive = (webinarDate, webinarTime, durationMinutes = 60, minutesBefore = 15) => {
  const timing = getWebinarTimingState(webinarDate, webinarTime, durationMinutes, minutesBefore);

  return {
    canGoLive: timing.canHost,
    reason: timing.reason,
    timeUntil: timing.reason
  };
};

export const hasWebinarEnded = (webinarDate, webinarTime, durationMinutes = 60) => {
  const timing = getWebinarTimingState(webinarDate, webinarTime, durationMinutes, 15);
  return timing.state === 'completed';
};

export const getDisplayStatusForAdmin = (webinar) => {
  const backendStatus = normalizeWebinarStatus(webinar?.status);
  const timing = getWebinarTimingState(webinar?.date, webinar?.time, webinar?.duration || 60, 15);

  if (timing.state === 'completed') return 'completed';

  if (backendStatus === 'live') return 'live';

  if (timing.state === 'ready' || timing.state === 'in_progress') return 'ready';

  return 'upcoming';
};

export const filterWebinars = (webinars, { search, category, level, sortBy }) => {
  let filtered = [...webinars];

  if (search) {
    const searchLower = search.toLowerCase();
    filtered = filtered.filter(
      w =>
        w.title.toLowerCase().includes(searchLower) ||
        w.description.toLowerCase().includes(searchLower) ||
        w.instructor.toLowerCase().includes(searchLower) ||
        (w.tags || []).some(tag => tag.toLowerCase().includes(searchLower))
    );
  }

  if (category && category !== 'all') {
    filtered = filtered.filter(w => w.category === category);
  }

  if (level && level !== 'all') {
    filtered = filtered.filter(w => w.level === level);
  }

  if (sortBy) {
    switch (sortBy) {
      case 'date-asc':
        filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
        break;
      case 'date-desc':
        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
        break;
      case 'title-asc':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'title-desc':
        filtered.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'popular':
        filtered.sort((a, b) => b.registeredCount - a.registeredCount);
        break;
      default:
        break;
    }
  }

  return filtered;
};

export const paginateArray = (array, page, itemsPerPage) => {
  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  return {
    items: array.slice(startIndex, endIndex),
    totalPages: Math.ceil(array.length / itemsPerPage),
    currentPage: page,
    totalItems: array.length
  };
};

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

export const getInitials = (name) => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};