export const generateMockData = () => {

  // ✅ Dynamic future date generator
  const getFutureDate = (daysToAdd) => {
    const date = new Date();
    date.setDate(date.getDate() + daysToAdd);
    return date.toISOString().split('T')[0];
  };

  const webinars = [
    {
      id: '1',
      title: 'Introduction to Machine Learning',
      description: 'Learn the fundamentals of machine learning...',
      category: 'Technology',
      instructor: 'Dr. Sarah Johnson',
      date: getFutureDate(5),
      time: '14:00',
      duration: 120,
      seats: 50,
      registeredCount: 32,
      price: 0,
      level: 'Beginner',
      imageUrl: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&q=80',
      tags: ['AI', 'Machine Learning', 'Python'],
      status: 'upcoming',
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      title: 'Advanced Web Development with React',
      description: 'Master advanced React concepts...',
      category: 'Technology',
      instructor: 'Michael Chen',
      date: getFutureDate(10),
      time: '15:30',
      duration: 90,
      seats: 40,
      registeredCount: 28,
      price: 49,
      level: 'Advanced',
      imageUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80',
      tags: ['React', 'JavaScript'],
      status: 'upcoming',
      createdAt: new Date().toISOString()
    },
    {
      id: '3',
      title: 'Digital Marketing Strategies 2026',
      description: 'Discover the latest digital marketing trends...',
      category: 'Marketing',
      instructor: 'Emily Rodriguez',
      date: getFutureDate(7),
      time: '10:00',
      duration: 60,
      seats: 100,
      registeredCount: 67,
      price: 0,
      level: 'Intermediate',
      imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
      tags: ['Marketing', 'SEO'],
      status: 'upcoming',
      createdAt: new Date().toISOString()
    },
    {
      id: '4',
      title: 'Financial Planning for Entrepreneurs',
      description: 'Learn essential financial planning strategies...',
      category: 'Business',
      instructor: 'David Thompson',
      date: getFutureDate(12),
      time: '16:00',
      duration: 90,
      seats: 60,
      registeredCount: 45,
      price: 79,
      level: 'Intermediate',
      imageUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80',
      tags: ['Finance', 'Business'],
      status: 'upcoming',
      createdAt: new Date().toISOString()
    },
    {
      id: '5',
      title: 'UX/UI Design Masterclass',
      description: 'Comprehensive guide to user experience...',
      category: 'Design',
      instructor: 'Jessica Wang',
      date: getFutureDate(9),
      time: '13:00',
      duration: 120,
      seats: 35,
      registeredCount: 30,
      price: 99,
      level: 'Advanced',
      imageUrl: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80',
      tags: ['UX', 'UI'],
      status: 'upcoming',
      createdAt: new Date().toISOString()
    },
    {
      id: '6',
      title: 'Data Science with Python',
      description: 'Explore data science fundamentals...',
      category: 'Technology',
      instructor: 'Dr. Robert Kim',
      date: getFutureDate(15),
      time: '11:00',
      duration: 150,
      seats: 45,
      registeredCount: 38,
      price: 0,
      level: 'Intermediate',
      imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
      tags: ['Python', 'Data Science'],
      status: 'upcoming',
      createdAt: new Date().toISOString()
    }
  ];

  const users = [
    {
      id: 'admin1',
      name: 'Admin User',
      email: 'admin@eduweb.com',
      password: 'admin123',
      role: 'admin'
    },
    {
      id: 'user1',
      name: 'John Doe',
      email: 'john@example.com',
      password: 'user123',
      role: 'user'
    }
  ];

  const registrations = [];

  const resources = [];

  return { webinars, users, registrations, resources };
};