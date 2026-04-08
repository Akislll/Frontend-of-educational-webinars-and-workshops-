import React from 'react';
import { Link } from 'react-router';
import { Video, Users, Calendar, FileText, TrendingUp, ArrowUpRight, GraduationCap, MessageSquare } from 'lucide-react';
import { useData } from '../../context/DataContext';
import AdminLayout from '../../layouts/AdminLayout';
import LiveSessionQuickStart from '../../components/LiveSessionQuickStart';

const AdminDashboard = () => {
  const { webinars, users, registrations, resources, exams, feedbacks } = useData();

  const stats = [
    {
      icon: Video,
      label: 'Total Webinars',
      value: webinars.length,
      change: '+12%',
      color: 'from-blue-600 to-blue-400',
      link: '/admin/webinars'
    },
    {
      icon: GraduationCap,
      label: 'Total Exams',
      value: exams.length,
      change: '+15%',
      color: 'from-indigo-600 to-indigo-400',
      link: '/admin/exams'
    },
    {
      icon: MessageSquare,
      label: 'Total Feedback',
      value: feedbacks.length,
      change: '+18%',
      color: 'from-green-600 to-green-400',
      link: '/admin/feedback'
    },
    {
      icon: Users,
      label: 'Total Users',
      value: users.length,
      change: '+8%',
      color: 'from-purple-600 to-purple-400',
      link: '/admin/users'
    },
    {
      icon: Calendar,
      label: 'Registrations',
      value: registrations.length,
      change: '+24%',
      color: 'from-pink-600 to-pink-400',
      link: '/admin/registrations'
    }
  ];

  const recentWebinars = webinars.slice(0, 5);
  const recentRegistrations = registrations.slice(0, 5);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Dashboard Overview
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Welcome back! Here's what's happening with your platform.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <Link
              key={stat.label}
              to={stat.link}
              className="group bg-white dark:bg-slate-800 rounded-xl p-6 border border-gray-200 dark:border-slate-700 hover:shadow-xl transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm font-medium">
                  <TrendingUp className="w-4 h-4" />
                  {stat.change}
                </div>
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                  {stat.value}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {stat.label}
                  <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Webinars */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Recent Webinars
              </h2>
              <Link
                to="/admin/webinars"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {recentWebinars.map((webinar) => (
                <div
                  key={webinar.id}
                  className="flex items-start gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                >
                  <img
                    src={webinar.imageUrl}
                    alt={webinar.title}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                      {webinar.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {webinar.instructor}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                        {webinar.category}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-500">
                        {webinar.registeredCount}/{webinar.seats} registered
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Registrations */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Recent Registrations
              </h2>
              <Link
                to="/admin/registrations"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {recentRegistrations.map((registration) => {
                const user = users.find(u => u.id === registration.userId);
                const webinar = webinars.find(w => w.id === registration.webinarId);
                return (
                  <div
                    key={registration.id}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-semibold">
                      {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 dark:text-gray-100">
                        {user?.name || 'Unknown User'}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                        {webinar?.title || 'Unknown Webinar'}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      registration.status === 'confirmed'
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                        : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                    }`}>
                      {registration.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <Link
              to="/admin/webinars"
              className="p-4 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 transition-all group"
            >
              <Video className="w-8 h-8 mb-2" />
              <h3 className="font-semibold mb-1">Create Webinar</h3>
              <p className="text-sm text-blue-100">Add a new webinar to your platform</p>
            </Link>
            <Link
              to="/admin/users"
              className="p-4 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 transition-all group"
            >
              <Users className="w-8 h-8 mb-2" />
              <h3 className="font-semibold mb-1">Manage Users</h3>
              <p className="text-sm text-blue-100">View and manage user accounts</p>
            </Link>
            <Link
              to="/admin/resources"
              className="p-4 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 transition-all group"
            >
              <FileText className="w-8 h-8 mb-2" />
              <h3 className="font-semibold mb-1">Upload Resources</h3>
              <p className="text-sm text-blue-100">Add learning materials</p>
            </Link>
          </div>
        </div>

        {/* Live Session Quick Start */}
        <LiveSessionQuickStart />
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;