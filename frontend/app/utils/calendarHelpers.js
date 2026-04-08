// Generate .ics file content for calendar download
export const generateICS = (webinar) => {
  const formatDate = (dateStr, timeStr) => {
    const date = new Date(`${dateStr}T${timeStr}`);
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const startDate = formatDate(webinar.date, webinar.time);
  
  // Calculate end date (add duration)
  const durationMinutes = parseInt(webinar.duration) || 60;
  const endDateTime = new Date(new Date(`${webinar.date}T${webinar.time}`).getTime() + durationMinutes * 60000);
  const endDate = endDateTime.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EduWeb Connect//Webinar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${webinar.id}@eduwebconnect.com`,
    `DTSTAMP:${formatDate(new Date().toISOString().split('T')[0], '00:00')}`,
    `DTSTART:${startDate}`,
    `DTEND:${endDate}`,
    `SUMMARY:${webinar.title}`,
    `DESCRIPTION:${webinar.description || 'Join this webinar on EduWeb Connect'}`,
    `LOCATION:Online - EduWeb Connect`,
    `ORGANIZER:CN=${webinar.instructor}`,
    'STATUS:CONFIRMED',
    'SEQUENCE:0',
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Webinar starts in 15 minutes',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  return icsContent;
};

export const downloadICS = (webinar) => {
  const icsContent = generateICS(webinar);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${webinar.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.ics`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Google Calendar URL
export const getGoogleCalendarUrl = (webinar) => {
  const startDate = new Date(`${webinar.date}T${webinar.time}`);
  const durationMinutes = parseInt(webinar.duration) || 60;
  const endDate = new Date(startDate.getTime() + durationMinutes * 60000);

  const formatGoogleDate = (date) => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: webinar.title,
    dates: `${formatGoogleDate(startDate)}/${formatGoogleDate(endDate)}`,
    details: webinar.description || 'Join this webinar on EduWeb Connect',
    location: 'Online - EduWeb Connect',
    sprop: 'name:EduWeb Connect'
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

// Outlook Calendar URL
export const getOutlookCalendarUrl = (webinar) => {
  const startDate = new Date(`${webinar.date}T${webinar.time}`);
  const durationMinutes = parseInt(webinar.duration) || 60;
  const endDate = new Date(startDate.getTime() + durationMinutes * 60000);

  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: webinar.title,
    startdt: startDate.toISOString(),
    enddt: endDate.toISOString(),
    body: webinar.description || 'Join this webinar on EduWeb Connect',
    location: 'Online - EduWeb Connect'
  });

  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
};
