import React, { useMemo, useState } from 'react';
import { Plus, Search, Edit, Trash2, X, Radio, StopCircle, Video, Clock, AlertTriangle } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/useToast';
import { useNavigate } from 'react-router';
import AdminLayout from '../../layouts/AdminLayout';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { formatDate, formatTime } from '../../utils/helpers';

const normalizeStatus = (status) => (status || '').toString().trim().toLowerCase();

const getStartDateTime = (dateValue, timeValue) => {
  if (!dateValue || !timeValue) return null;

  const datePart = String(dateValue).includes('T')
    ? String(dateValue).split('T')[0]
    : String(dateValue);

  const [year, month, day] = datePart.split('-').map(Number);
  const [hours, minutes] = String(timeValue).split(':').map(Number);

  if (!year || !month || !day || Number.isNaN(hours) || Number.isNaN(minutes)) {
    return null;
  }

  return new Date(year, month - 1, day, hours, minutes, 0, 0);
};

const getAdminWebinarState = (webinar) => {
  const now = new Date();
  const start = getStartDateTime(webinar.date, webinar.time);
  const durationMinutes = Number(webinar.duration || 60);
  const backendStatus = normalizeStatus(webinar.status);

  if (!start) {
    return {
      displayStatus: 'upcoming',
      canHost: false,
      isLive: false,
      reason: 'Invalid date/time'
    };
  }

  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
  const hostWindowStart = new Date(start.getTime() - 15 * 60 * 1000);

  if (backendStatus === 'live' && now <= end) {
    return {
      displayStatus: 'live',
      canHost: false,
      isLive: true,
      reason: 'Live now'
    };
  }

  if (now > end) {
    return {
      displayStatus: 'completed',
      canHost: false,
      isLive: false,
      reason: 'Webinar completed'
    };
  }

  if (now >= hostWindowStart && now <= end) {
    return {
      displayStatus: 'ready',
      canHost: true,
      isLive: false,
      reason: 'Ready to host'
    };
  }

  return {
    displayStatus: 'upcoming',
    canHost: false,
    isLive: false,
    reason: 'Too early to host'
  };
};

const ManageWebinars = () => {
  const { webinars, addWebinar, updateWebinar, deleteWebinar, startWebinar, endWebinar } = useData();
  const { currentUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingWebinar, setEditingWebinar] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [emergencyStopConfirm, setEmergencyStopConfirm] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Technology',
    instructor: '',
    date: '',
    time: '',
    duration: 60,
    seats: 50,
    price: 0,
    level: 'Beginner',
    imageUrl: '',
    tags: ''
  });

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: 'Technology',
      instructor: '',
      date: '',
      time: '',
      duration: 60,
      seats: 50,
      price: 0,
      level: 'Beginner',
      imageUrl: '',
      tags: ''
    });
    setEditingWebinar(null);
  };

  const handleEdit = (webinar) => {
    setEditingWebinar(webinar);
    setFormData({
      title: webinar.title,
      description: webinar.description,
      category: webinar.category,
      instructor: webinar.instructor,
      date: String(webinar.date).includes('T') ? String(webinar.date).split('T')[0] : webinar.date,
      time: webinar.time,
      duration: webinar.duration,
      seats: webinar.seats,
      price: webinar.price,
      level: webinar.level,
      imageUrl: webinar.imageUrl,
      tags: webinar.tags?.join(', ') || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const webinarData = {
      ...formData,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
      duration: parseInt(formData.duration, 10),
      seats: parseInt(formData.seats, 10),
      price: parseFloat(formData.price),
      registeredCount: editingWebinar?.registeredCount || 0,
      status: normalizeStatus(editingWebinar?.status || 'upcoming'),
      createdBy: editingWebinar?.createdBy || currentUser?.id
    };

    try {
      if (editingWebinar) {
        await updateWebinar(editingWebinar.id, webinarData);
        toast.success('Webinar updated successfully!');
      } else {
        await addWebinar(webinarData);
        toast.success('Webinar created successfully!');
      }

      setShowModal(false);
      resetForm();
    } catch (error) {
      toast.error(error.message || 'Failed to save webinar');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteWebinar(id);
      toast.success('Webinar deleted successfully!');
      setDeleteConfirm(null);
    } catch (error) {
      toast.error(error.message || 'Failed to delete webinar');
    }
  };

  const handleStartSession = async (webinar) => {
    try {
      await startWebinar(webinar.id);
      toast.success(`Webinar "${webinar.title}" is now live`);
      navigate(`/live-session/${webinar.id}`);
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Failed to host webinar');
    }
  };

  const handleEndSession = async (webinar) => {
    try {
      await endWebinar(webinar.id);
      toast.success(`Live session ended for "${webinar.title}"`);
      setEmergencyStopConfirm(null);
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Failed to end webinar');
    }
  };

  const handleJoinSession = (webinar) => {
    navigate(`/live-session/${webinar.id}`);
  };

  const filteredWebinars = useMemo(() => {
    return webinars.filter((w) =>
      w.title.toLowerCase().includes(search.toLowerCase()) ||
      w.instructor.toLowerCase().includes(search.toLowerCase()) ||
      w.category.toLowerCase().includes(search.toLowerCase())
    );
  }, [webinars, search]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Manage Webinars
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Create, edit, and manage all webinars
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg shadow-blue-600/30"
          >
            <Plus className="w-5 h-5" />
            Add Webinar
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search webinars..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {filteredWebinars.length > 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-slate-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Webinar
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Date & Time
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Seats
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                  {filteredWebinars.map((webinar) => {
                    const state = getAdminWebinarState(webinar);

                    return (
                      <tr key={webinar.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={webinar.imageUrl}
                              alt={webinar.title}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                            <div>
                              <div className="font-medium text-gray-900 dark:text-gray-100">
                                {webinar.title}
                              </div>
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                {webinar.instructor}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="px-2 py-1 text-xs rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                            {webinar.category}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-2 py-1 text-xs rounded-full uppercase ${
                              state.displayStatus === 'upcoming'
                                ? 'bg-gray-100 dark:bg-gray-900/30 text-gray-600 dark:text-gray-400'
                                : state.displayStatus === 'ready'
                                ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                                : state.displayStatus === 'live'
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                                : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                            }`}
                          >
                            {state.displayStatus === 'ready' ? 'READY TO HOST' : state.displayStatus}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                          {formatDate(webinar.date)}
                          <br />
                          {formatTime(webinar.time)}
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                          {webinar.registeredCount} / {webinar.seats}
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                          {Number(webinar.price) === 0 ? 'Free' : `$${webinar.price}`}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleEdit(webinar)}
                              className="p-2 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                              title="Edit webinar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => setDeleteConfirm(webinar)}
                              className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                              title="Delete webinar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                            {state.canHost && !state.isLive ? (
                              <button
                                onClick={() => handleStartSession(webinar)}
                                className="p-2 rounded-lg text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                                title="Host webinar"
                              >
                                <Video className="w-4 h-4" />
                              </button>
                            ) : state.displayStatus === 'upcoming' ? (
                              <button
                                disabled
                                className="p-2 rounded-lg text-gray-400 dark:text-gray-600 cursor-not-allowed opacity-50"
                                title={state.reason}
                              >
                                <Clock className="w-4 h-4" />
                              </button>
                            ) : null}

                            {state.isLive && (
                              <>
                                {webinar.createdBy === currentUser?.id ? (
                                  <button
                                    onClick={() => handleEndSession(webinar)}
                                    className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                    title="End live session"
                                  >
                                    <StopCircle className="w-4 h-4" />
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => setEmergencyStopConfirm(webinar)}
                                    className="p-2 rounded-lg text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
                                    title="Emergency stop"
                                  >
                                    <AlertTriangle className="w-4 h-4" />
                                  </button>
                                )}

                                <button
                                  onClick={() => handleJoinSession(webinar)}
                                  className="p-2 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                                  title="Join live session"
                                >
                                  <Radio className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-12">
            <EmptyState
              icon={Search}
              title="No webinars found"
              description="Try adjusting your search or create a new webinar"
              action={
                <button
                  onClick={() => setShowModal(true)}
                  className="px-4 py-2 rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                >
                  Create Webinar
                </button>
              }
            />
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {editingWebinar ? 'Edit Webinar' : 'Create New Webinar'}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description *
                </label>
                <textarea
                  required
                  rows="4"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category *
                  </label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="Technology">Technology</option>
                    <option value="Programming">Programming</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Digital Marketing">Digital Marketing</option>
                    <option value="Business">Business</option>
                    <option value="Design">Design</option>
                    <option value="Personal Development">Personal Development</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Level *
                  </label>
                  <select
                    required
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Instructor *
                </label>
                <input
                  type="text"
                  required
                  value={formData.instructor}
                  onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Duration (min) *
                  </label>
                  <input
                    type="number"
                    required
                    min="15"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Total Seats *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.seats}
                    onChange={(e) => setFormData({ ...formData, seats: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Price ($) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Image URL *
                </label>
                <input
                  type="url"
                  required
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="React, JavaScript, Web Development"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 px-4 py-3 rounded-xl font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 rounded-xl font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg shadow-blue-600/30"
                >
                  {editingWebinar ? 'Update Webinar' : 'Create Webinar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => handleDelete(deleteConfirm.id)}
        title="Delete Webinar"
        message={`Are you sure you want to delete "${deleteConfirm?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={!!emergencyStopConfirm}
        onClose={() => setEmergencyStopConfirm(null)}
        onConfirm={() => handleEndSession(emergencyStopConfirm)}
        title="Emergency Stop Webinar"
        message={`Are you sure you want to emergency stop "${emergencyStopConfirm?.title}"? This will end the live session immediately.`}
        confirmText="Emergency Stop"
        variant="warning"
      />
    </AdminLayout>
  );
};

export default ManageWebinars;