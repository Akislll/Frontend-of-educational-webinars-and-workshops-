import { toast } from 'sonner';

/**
 * Show a toast notification based on notification type
 * @param {Object} notification - The notification object
 */
export const showNotificationToast = (notification) => {
  const { type, title, message } = notification;

  switch (type) {
    case 'registration':
      toast.success(title, {
        description: message,
        duration: 4000,
      });
      break;
    
    case 'new_webinar':
      toast.info(title, {
        description: message,
        duration: 5000,
      });
      break;
    
    case 'webinar_live':
      toast.error(title, {
        description: message,
        duration: 6000,
        action: {
          label: 'Join Now',
          onClick: () => {
            // Navigation will be handled by NotificationCenter click
            console.log('Join webinar:', notification.webinarId);
          },
        },
      });
      break;
    
    case 'reminder':
      toast.warning(title, {
        description: message,
        duration: 5000,
      });
      break;
    
    case 'cancellation':
      toast.error(title, {
        description: message,
        duration: 4000,
      });
      break;
    
    default:
      toast(title, {
        description: message,
        duration: 4000,
      });
  }
};

/**
 * Get notification icon class based on type
 * @param {string} type - The notification type
 * @returns {string} - Icon class name
 */
export const getNotificationIconClass = (type) => {
  switch (type) {
    case 'registration':
      return 'text-green-600';
    case 'new_webinar':
      return 'text-blue-600';
    case 'webinar_live':
      return 'text-red-600';
    case 'reminder':
      return 'text-orange-600';
    case 'cancellation':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
};

/**
 * Get notification status color
 * @param {string} status - The notification status
 * @returns {string} - Color class
 */
export const getNotificationStatusColor = (status) => {
  switch (status) {
    case 'success':
      return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
    case 'reminder':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
    case 'info':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
  }
};
