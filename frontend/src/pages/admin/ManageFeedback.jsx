import React, { useState } from 'react';
import { 
  MessageSquare, 
  Star, 
  TrendingUp, 
  Users, 
  Award,
  Filter,
  Download,
  Search,
  BarChart3,
  Eye,
  Trash2,
  Calendar
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line
} from 'recharts';
import { useData } from '../../context/DataContext';
import AdminLayout from '../../layouts/AdminLayout';
import RatingStars from '../../components/RatingStars';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../hooks/useToast';

const ManageFeedback = () => {
  const { feedbacks, webinars, users, deleteFeedback } = useData();
  const toast = useToast();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRating, setFilterRating] = useState('all');
  const [filterWebinar, setFilterWebinar] = useState('all');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [expandedFeedback, setExpandedFeedback] = useState(null);

  // Calculate statistics
  const totalFeedbacks = feedbacks.length;
  const averageRating = totalFeedbacks > 0
    ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / totalFeedbacks).toFixed(1)
    : 0;
  const certificateRequests = feedbacks.filter(f => f.requestCertificate).length;
  const uniqueUsers = new Set(feedbacks.map(f => f.userId)).size;

  // Rating distribution for chart
  const ratingDistribution = [
    { rating: '5 Stars', count: feedbacks.filter(f => f.rating === 5).length },
    { rating: '4 Stars', count: feedbacks.filter(f => f.rating === 4).length },
    { rating: '3 Stars', count: feedbacks.filter(f => f.rating === 3).length },
    { rating: '2 Stars', count: feedbacks.filter(f => f.rating === 2).length },
    { rating: '1 Star', count: feedbacks.filter(f => f.rating === 1).length }
  ];

  // Sentiment distribution for pie chart
  const sentimentData = [
    { name: 'Excellent (5★)', value: feedbacks.filter(f => f.rating === 5).length, color: '#10B981' },
    { name: 'Very Good (4★)', value: feedbacks.filter(f => f.rating === 4).length, color: '#3B82F6' },
    { name: 'Good (3★)', value: feedbacks.filter(f => f.rating === 3).length, color: '#F59E0B' },
    { name: 'Fair (2★)', value: feedbacks.filter(f => f.rating === 2).length, color: '#EF4444' },
    { name: 'Poor (1★)', value: feedbacks.filter(f => f.rating === 1).length, color: '#DC2626' }
  ].filter(item => item.value > 0);

  // Webinar feedback count
  const webinarFeedbackData = webinars
    .map(w => ({
      name: w.title.length > 20 ? w.title.substring(0, 20) + '...' : w.title,
      feedbacks: feedbacks.filter(f => String(f.webinarId) === String(w.id)).length,
      avgRating: feedbacks.filter(f => String(f.webinarId) === String(w.id)).length > 0
        ? (feedbacks.filter(f => String(f.webinarId) === String(w.id))
            .reduce((sum, f) => sum + f.rating, 0) / 
            feedbacks.filter(f => String(f.webinarId) === String(w.id)).length).toFixed(1)
        : 0
    }))
    .filter(w => w.feedbacks > 0)
    .sort((a, b) => b.feedbacks - a.feedbacks)
    .slice(0, 10);

  // Filter feedbacks
  const filteredFeedbacks = feedbacks.filter(feedback => {
    const webinar = webinars.find(w => String(w.id) === String(feedback.webinarId));
    const user = users.find(u => u.id === feedback.userId);
    
    const matchesSearch = 
      feedback.comment.toLowerCase().includes(searchTerm.toLowerCase()) ||
      webinar?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user?.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRating = filterRating === 'all' || feedback.rating === parseInt(filterRating);
    const matchesWebinar = filterWebinar === 'all' || String(feedback.webinarId) === filterWebinar;
    
    return matchesSearch && matchesRating && matchesWebinar;
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const handleDelete = (id) => {
    deleteFeedback(id);
    toast.success('Feedback deleted successfully');
    setDeleteConfirm(null);
  };

  const exportToCSV = () => {
    const csvData = filteredFeedbacks.map(f => {
      const webinar = webinars.find(w => String(w.id) === String(f.webinarId));
      const user = users.find(u => u.id === f.userId);
      return {
        Date: new Date(f.createdAt).toLocaleDateString(),
        Webinar: webinar?.title || 'Unknown',
        User: user?.name || 'Unknown',
        Email: user?.email || 'Unknown',
        Rating: f.rating,
        Comment: f.comment.replace(/,/g, ';'),
        CertificateRequested: f.requestCertificate ? 'Yes' : 'No'
      };
    });

    const headers = Object.keys(csvData[0] || {}).join(',');
    const rows = csvData.map(row => Object.values(row).join(',')).join('\n');
    const csv = `${headers}\n${rows}`;
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `feedback-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    
    toast.success('Feedback exported to CSV');
  };

  const stats = [
    {
      icon: MessageSquare,
      label: 'Total Feedback',
      value: totalFeedbacks,
      color: 'from-blue-600 to-blue-400'
    },
    {
      icon: Star,
      label: 'Average Rating',
      value: averageRating,
      color: 'from-yellow-600 to-yellow-400'
    },
    {
      icon: Users,
      label: 'Unique Users',
      value: uniqueUsers,
      color: 'from-purple-600 to-purple-400'
    },
    {
      icon: Award,
      label: 'Certificate Requests',
      value: certificateRequests,
      color: 'from-pink-600 to-pink-400'
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Manage Feedback
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              View and analyze student feedback with comprehensive analytics
            </p>
          </div>
          <button
            onClick={exportToCSV}
            disabled={filteredFeedbacks.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl hover:from-green-700 hover:to-green-600 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-5 h-5" />
            Export to CSV
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-gray-200 dark:border-slate-700"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {stat.value}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Analytics Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Rating Distribution Bar Chart */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Rating Distribution
              </h3>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ratingDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis 
                  dataKey="rating" 
                  stroke="#6B7280"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke="#6B7280"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
                <Bar dataKey="count" fill="#2563EB" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Sentiment Pie Chart */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Feedback Sentiment
              </h3>
            </div>
            {sentimentData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={sentimentData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {sentimentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-500 dark:text-gray-400">
                No data available
              </div>
            )}
          </div>
        </div>

        {/* Top Webinars by Feedback */}
        {webinarFeedbackData.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
            <div className="flex items-center gap-2 mb-6">
              <Award className="w-5 h-5 text-green-600 dark:text-green-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Top Webinars by Feedback Count
              </h3>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={webinarFeedbackData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis 
                  dataKey="name" 
                  stroke="#6B7280"
                  style={{ fontSize: '11px' }}
                  angle={-45}
                  textAnchor="end"
                  height={100}
                />
                <YAxis 
                  stroke="#6B7280"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
                <Bar dataKey="feedbacks" fill="#10B981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              Filters
            </h3>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search feedback..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={filterRating}
              onChange={(e) => setFilterRating(e.target.value)}
              className="px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-xl text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
            <select
              value={filterWebinar}
              onChange={(e) => setFilterWebinar(e.target.value)}
              className="px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-xl text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Webinars</option>
              {webinars.map(w => (
                <option key={w.id} value={w.id}>{w.title}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Feedback List */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
          <div className="p-6 border-b border-gray-200 dark:border-slate-700">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              All Feedback ({filteredFeedbacks.length})
            </h3>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-slate-700">
            {filteredFeedbacks.length > 0 ? (
              filteredFeedbacks.map((feedback) => {
                const webinar = webinars.find(w => String(w.id) === String(feedback.webinarId));
                const user = users.find(u => u.id === feedback.userId);
                const isExpanded = expandedFeedback === feedback.id;

                return (
                  <div key={feedback.id} className="p-6 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                          {webinar?.title || 'Unknown Webinar'}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          by {user?.name || 'Unknown User'} ({user?.email || 'N/A'})
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setExpandedFeedback(isExpanded ? null : feedback.id)}
                          className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-600 rounded-lg transition-colors"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(feedback)}
                          className="p-2 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                          title="Delete feedback"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 mb-3">
                      <RatingStars rating={feedback.rating} readonly size="sm" />
                      <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(feedback.createdAt).toLocaleDateString()}
                      </span>
                      {feedback.requestCertificate && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-full text-xs">
                          <Award className="w-3 h-3" />
                          Certificate Requested
                        </span>
                      )}
                    </div>

                    {isExpanded && (
                      <div className="bg-gray-50 dark:bg-slate-900 rounded-lg p-4 mt-3">
                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                          {feedback.comment}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="p-12 text-center text-gray-500 dark:text-gray-400">
                No feedback found matching your filters
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => handleDelete(deleteConfirm.id)}
        title="Delete Feedback"
        message="Are you sure you want to delete this feedback? This action cannot be undone."
        confirmText="Delete"
        isDangerous
      />
    </AdminLayout>
  );
};

export default ManageFeedback;
