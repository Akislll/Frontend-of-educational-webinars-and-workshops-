export const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) {
    return;
  }

  // Get headers from first object
  const headers = Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    headers.join(','), // Header row
    ...data.map(row =>
      headers.map(header => {
        const value = row[header];
        // Escape commas and quotes
        const escaped = String(value).replace(/"/g, '""');
        return `"${escaped}"`;
      }).join(',')
    )
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportRegistrationsToCSV = (registrations, users, webinars) => {
  const data = registrations.map(reg => {
    const user = users.find(u => u.id === reg.userId);
    const webinar = webinars.find(w => w.id === reg.webinarId);
    
    return {
      'Registration ID': reg.id,
      'User Name': user?.name || 'Unknown',
      'User Email': user?.email || 'Unknown',
      'Webinar Title': webinar?.title || 'Unknown',
      'Webinar Date': webinar?.date || 'Unknown',
      'Registration Date': reg.registeredAt,
      'Status': reg.status || 'confirmed',
      'Attended': reg.attended ? 'Yes' : 'No'
    };
  });

  exportToCSV(data, `registrations-${new Date().toISOString().split('T')[0]}`);
};

export const exportWebinarsToCSV = (webinars) => {
  const data = webinars.map(w => ({
    'ID': w.id,
    'Title': w.title,
    'Instructor': w.instructor,
    'Category': w.category,
    'Date': w.date,
    'Time': w.time,
    'Duration': w.duration,
    'Price': w.price,
    'Capacity': w.capacity,
    'Status': w.status || 'upcoming',
    'Featured': w.featured ? 'Yes' : 'No',
    'Created At': w.createdAt
  }));

  exportToCSV(data, `webinars-${new Date().toISOString().split('T')[0]}`);
};

export const exportUsersToCSV = (users) => {
  const data = users.map(u => ({
    'ID': u.id,
    'Name': u.name,
    'Email': u.email,
    'Role': u.role,
    'Created At': u.createdAt
  }));

  exportToCSV(data, `users-${new Date().toISOString().split('T')[0]}`);
};
