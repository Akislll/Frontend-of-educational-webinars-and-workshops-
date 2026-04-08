import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const DataContext = createContext(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};

const normalizeStatus = (status) => (status || '').toString().trim().toLowerCase();

const normalizeWebinar = (webinar) => {
  if (!webinar) return webinar;
  return {
    ...webinar,
    status: normalizeStatus(webinar.status || 'upcoming'),
    registeredCount: Number(webinar.registeredCount || 0),
    seats: Number(webinar.seats || 0),
    duration: Number(webinar.duration || 60),
    price: Number(webinar.price || 0),
    tags: Array.isArray(webinar.tags) ? webinar.tags : []
  };
};

export const DataProvider = ({ children }) => {
  const { currentUser, isAuthenticated, isAdmin } = useAuth();

  const [webinars, setWebinars] = useState([]);
  const [users, setUsers] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [resources, setResources] = useState([]);
  const [exams, setExams] = useState([]);
  const [examResults, setExamResults] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);

  const [liveSessions, setLiveSessions] = useState({});
  const [chatMessages, setChatMessages] = useState({});
  const [polls, setPolls] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const loadPublicData = async () => {
    const webinarList = await api.get('/api/webinars', false);
    const normalized = Array.isArray(webinarList) ? webinarList.map(normalizeWebinar) : [];
    setWebinars(normalized);
  };

  const loadPrivateData = async () => {
    if (!isAuthenticated) {
      setUsers([]);
      setRegistrations([]);
      setResources([]);
      setExams([]);
      setExamResults([]);
      setFeedbacks([]);
      return;
    }

    setIsSyncing(true);
    try {
      const [registrationList, resourceList, examList, examResultList, feedbackList] = await Promise.all([
        api.get('/api/registrations'),
        api.get('/api/resources'),
        api.get('/api/exams'),
        api.get('/api/exams/results'),
        api.get('/api/feedbacks')
      ]);

      setRegistrations(Array.isArray(registrationList) ? registrationList : []);
      setResources(Array.isArray(resourceList) ? resourceList : []);
      setExams(Array.isArray(examList) ? examList : []);
      setExamResults(Array.isArray(examResultList) ? examResultList : []);
      setFeedbacks(Array.isArray(feedbackList) ? feedbackList : []);

      if (isAdmin) {
        const userList = await api.get('/api/users');
        setUsers(Array.isArray(userList) ? userList : []);
      } else if (currentUser) {
        setUsers([currentUser]);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    loadPublicData().catch(console.error);
  }, []);

  useEffect(() => {
    loadPrivateData().catch(console.error);
  }, [isAuthenticated, isAdmin, currentUser?.id]);

  const addWebinar = async (webinar) => {
    const created = await api.post('/api/webinars', webinar);
    const normalized = normalizeWebinar(created);
    setWebinars(prev => [normalized, ...prev]);
    return normalized;
  };

  const updateWebinar = async (id, updates) => {
    const updated = await api.put(`/api/webinars/${id}`, updates);
    const normalized = normalizeWebinar(updated);
    setWebinars(prev => prev.map(w => String(w.id) === String(id) ? normalized : w));
    return normalized;
  };

  const deleteWebinar = async (id) => {
    await api.delete(`/api/webinars/${id}`);
    setWebinars(prev => prev.filter(w => String(w.id) !== String(id)));
    setRegistrations(prev => prev.filter(r => String(r.webinarId) !== String(id)));
    setResources(prev => prev.filter(r => String(r.webinarId) !== String(id)));
  };

  const addUser = async (user) => {
    const created = await api.post('/api/auth/register', user, false);
    const nextUser = created.user;
    setUsers(prev => [nextUser, ...prev]);
    return nextUser;
  };

  const updateUser = async (id, updates) => {
    const updated = await api.put(`/api/users/${id}`, updates);
    setUsers(prev => prev.map(u => String(u.id) === String(id) ? updated : u));
    return updated;
  };

  const deleteUser = async (id) => {
    await api.delete(`/api/users/${id}`);
    setUsers(prev => prev.filter(u => String(u.id) !== String(id)));
    setRegistrations(prev => prev.filter(r => String(r.userId) !== String(id)));
  };

  const addRegistration = async (registration) => {
    const created = await api.post('/api/registrations', registration);
    setRegistrations(prev => [created, ...prev]);
    await loadPublicData();
    return created;
  };

  const updateRegistration = async (id, updates) => {
    setRegistrations(prev => prev.map(r => String(r.id) === String(id) ? { ...r, ...updates } : r));
  };

  const deleteRegistration = async (id) => {
    await api.delete(`/api/registrations/${id}`);
    setRegistrations(prev => prev.filter(r => String(r.id) !== String(id)));
    await loadPublicData();
  };

  const cancelRegistration = async (userId, webinarId) => {
    await api.delete(`/api/registrations/cancel?userId=${encodeURIComponent(userId)}&webinarId=${encodeURIComponent(webinarId)}`);
    setRegistrations(prev => prev.filter(r => !(String(r.userId) === String(userId) && String(r.webinarId) === String(webinarId))));
    await loadPublicData();
  };

  const addResource = async (resource) => {
    const created = await api.post('/api/resources', resource);
    setResources(prev => [created, ...prev]);
    return created;
  };

  const updateResource = async (id, updates) => {
    const updated = await api.put(`/api/resources/${id}`, updates);
    setResources(prev => prev.map(r => String(r.id) === String(id) ? updated : r));
    return updated;
  };

  const deleteResource = async (id) => {
    await api.delete(`/api/resources/${id}`);
    setResources(prev => prev.filter(r => String(r.id) !== String(id)));
  };

  const getWebinarById = (id) => webinars.find(w => String(w.id) === String(id));
  const getUserById = (id) => users.find(u => String(u.id) === String(id));
  const getRegistrationsByUser = (userId) => registrations.filter(r => String(r.userId) === String(userId));
  const getRegistrationsByWebinar = (webinarId) => registrations.filter(r => String(r.webinarId) === String(webinarId));
  const getResourcesByWebinar = (webinarId) => resources.filter(r => String(r.webinarId) === String(webinarId));
  const isUserRegistered = (userId, webinarId) => registrations.some(r => String(r.userId) === String(userId) && String(r.webinarId) === String(webinarId));

  const startWebinar = async (webinarId) => {
    const updated = await api.patch(`/api/webinars/${webinarId}/status`, { status: 'live' });
    const normalized = normalizeWebinar(updated);

    setWebinars(prev =>
      prev.map(w =>
        String(w.id) === String(webinarId)
          ? { ...normalizeWebinar(w), ...normalized, status: 'live' }
          : w
      )
    );

    setLiveSessions(prev => ({
      ...prev,
      [webinarId]: {
        ...(prev[webinarId] || {}),
        isLive: true,
        startedAt: new Date().toISOString(),
        participants: prev[webinarId]?.participants || [],
        chatEnabled: prev[webinarId]?.chatEnabled ?? true,
        hostControls: prev[webinarId]?.hostControls || {
          isMuted: false,
          isCameraOn: true,
          isScreenSharing: false
        }
      }
    }));

    setChatMessages(prev => ({ ...prev, [webinarId]: prev[webinarId] || [] }));

    await loadPublicData();

    return normalized;
  };

  const endWebinar = async (webinarId) => {
    const updated = await api.patch(`/api/webinars/${webinarId}/status`, { status: 'completed' });
    const normalized = normalizeWebinar(updated);

    setWebinars(prev =>
      prev.map(w =>
        String(w.id) === String(webinarId)
          ? { ...normalizeWebinar(w), ...normalized, status: 'completed' }
          : w
      )
    );

    setLiveSessions(prev => ({
      ...prev,
      [webinarId]: {
        ...(prev[webinarId] || {}),
        isLive: false,
        endedAt: new Date().toISOString()
      }
    }));

    await loadPublicData();

    return normalized;
  };

  const joinSession = (webinarId, userId) => {
    setLiveSessions(prev => {
      const session = prev[webinarId] || { participants: [], chatEnabled: true, hostControls: {} };
      if (session.participants?.find(p => p.userId === userId)) return prev;
      return {
        ...prev,
        [webinarId]: {
          ...session,
          participants: [...(session.participants || []), { userId, joinedAt: new Date().toISOString(), handRaised: false, isMuted: true }]
        }
      };
    });
  };

  const leaveSession = (webinarId, userId) => {
    setLiveSessions(prev => ({
      ...prev,
      [webinarId]: {
        ...(prev[webinarId] || {}),
        participants: (prev[webinarId]?.participants || []).filter(p => p.userId !== userId)
      }
    }));
  };

  const removeParticipant = (webinarId, userId) => leaveSession(webinarId, userId);

  const toggleHandRaise = (webinarId, userId) => {
    setLiveSessions(prev => ({
      ...prev,
      [webinarId]: {
        ...(prev[webinarId] || {}),
        participants: (prev[webinarId]?.participants || []).map(p => p.userId === userId ? { ...p, handRaised: !p.handRaised } : p)
      }
    }));
  };

  const toggleChatEnabled = (webinarId) => {
    setLiveSessions(prev => ({
      ...prev,
      [webinarId]: { ...(prev[webinarId] || {}), chatEnabled: !prev[webinarId]?.chatEnabled }
    }));
  };

  const updateHostControls = (webinarId, controls) => {
    setLiveSessions(prev => ({
      ...prev,
      [webinarId]: {
        ...(prev[webinarId] || {}),
        hostControls: { ...(prev[webinarId]?.hostControls || {}), ...controls }
      }
    }));
  };

  const getLiveSession = (webinarId) => liveSessions[webinarId] || null;

  const sendChatMessage = (webinarId, message) => {
    setChatMessages(prev => ({
      ...prev,
      [webinarId]: [...(prev[webinarId] || []), { id: Date.now().toString(), ...message, timestamp: new Date().toISOString() }]
    }));
  };

  const getChatMessages = (webinarId) => chatMessages[webinarId] || [];

  const createPoll = (webinarId, poll) => {
    const pollId = Date.now().toString();
    setPolls(prev => ({
      ...prev,
      [webinarId]: {
        ...(prev[webinarId] || {}),
        [pollId]: { id: pollId, ...poll, votes: {}, createdAt: new Date().toISOString(), isActive: true }
      }
    }));
    return pollId;
  };

  const votePoll = (webinarId, pollId, userId, optionIndex) => {
    setPolls(prev => ({
      ...prev,
      [webinarId]: {
        ...(prev[webinarId] || {}),
        [pollId]: {
          ...(prev[webinarId]?.[pollId] || {}),
          votes: { ...(prev[webinarId]?.[pollId]?.votes || {}), [userId]: optionIndex }
        }
      }
    }));
  };

  const closePoll = (webinarId, pollId) => {
    setPolls(prev => ({
      ...prev,
      [webinarId]: {
        ...(prev[webinarId] || {}),
        [pollId]: { ...(prev[webinarId]?.[pollId] || {}), isActive: false }
      }
    }));
  };

  const getWebinarPolls = (webinarId) => polls[webinarId] || {};

  const addNotification = (notification) => {
    const newNotification = {
      ...notification,
      id: `${Date.now()}-${Math.random()}`,
      createdAt: new Date().toISOString(),
      isRead: false
    };
    setNotifications(prev => [newNotification, ...prev]);
    return newNotification;
  };

  const markNotificationAsRead = (notificationId) => setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n));
  const markAllNotificationsAsRead = (userId) => setNotifications(prev => prev.map(n => n.userId === userId ? { ...n, isRead: true } : n));
  const deleteNotification = (notificationId) => setNotifications(prev => prev.filter(n => n.id !== notificationId));
  const clearAllNotifications = (userId) => setNotifications(prev => prev.filter(n => n.userId !== userId));
  const getUserNotifications = (userId) => notifications.filter(n => n.userId === userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const getUnreadCount = (userId) => notifications.filter(n => n.userId === userId && !n.isRead).length;

  const addExam = async (exam) => {
    const created = await api.post('/api/exams', {
      ...exam,
      questionsJson: typeof exam.questionsJson === 'string' ? exam.questionsJson : JSON.stringify(exam.questions || [])
    });
    setExams(prev => [created, ...prev]);
    return created;
  };

  const updateExam = async (id, updates) => {
    const updated = await api.put(`/api/exams/${id}`, {
      ...updates,
      questionsJson: typeof updates.questionsJson === 'string' ? updates.questionsJson : JSON.stringify(updates.questions || [])
    });
    setExams(prev => prev.map(e => String(e.id) === String(id) ? updated : e));
    return updated;
  };

  const deleteExam = async (id) => {
    await api.delete(`/api/exams/${id}`);
    setExams(prev => prev.filter(e => String(e.id) !== String(id)));
    setExamResults(prev => prev.filter(r => String(r.examId) !== String(id)));
  };

  const getExamById = (id) => exams.find(e => String(e.id) === String(id));
  const getExamsByWebinar = (webinarId) => exams.filter(e => String(e.webinarId) === String(webinarId));

  const addExamResult = async (examResult) => {
    const created = await api.post('/api/exams/results', {
      ...examResult,
      answersJson: typeof examResult.answersJson === 'string' ? examResult.answersJson : JSON.stringify(examResult.answers || {})
    });
    setExamResults(prev => [created, ...prev]);
    return created;
  };

  const getExamResult = (id) => examResults.find(r => String(r.id) === String(id));
  const getUserExamResults = (userId) => examResults.filter(r => String(r.userId) === String(userId));
  const getExamResults = (examId) => examResults.filter(r => String(r.examId) === String(examId));

  const addFeedback = async (feedback) => {
    const created = await api.post('/api/feedbacks', feedback);
    setFeedbacks(prev => [created, ...prev]);
    return created;
  };

  const updateFeedback = async (id, updates) => {
    const updated = await api.put(`/api/feedbacks/${id}`, updates);
    setFeedbacks(prev => prev.map(f => String(f.id) === String(id) ? updated : f));
    return updated;
  };

  const deleteFeedback = async (id) => {
    await api.delete(`/api/feedbacks/${id}`);
    setFeedbacks(prev => prev.filter(f => String(f.id) !== String(id)));
  };

  const getFeedbacksByWebinar = (webinarId) => feedbacks.filter(f => String(f.webinarId) === String(webinarId));
  const getFeedbacksByUser = (userId) => feedbacks.filter(f => String(f.userId) === String(userId));
  const getFeedbacksByExam = (examId) => feedbacks.filter(f => String(f.examId) === String(examId));

  const value = useMemo(() => ({
    webinars, users, registrations, resources, liveSessions, chatMessages, polls, notifications, exams, examResults, feedbacks, isSyncing,
    addWebinar, updateWebinar, deleteWebinar, getWebinarById,
    addUser, updateUser, deleteUser, getUserById,
    addRegistration, updateRegistration, deleteRegistration, cancelRegistration, getRegistrationsByUser, getRegistrationsByWebinar, isUserRegistered,
    addResource, updateResource, deleteResource, getResourcesByWebinar,
    startWebinar, endWebinar, joinSession, leaveSession, removeParticipant, toggleHandRaise, toggleChatEnabled, updateHostControls, getLiveSession,
    sendChatMessage, getChatMessages, createPoll, votePoll, closePoll, getWebinarPolls,
    addNotification, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification, clearAllNotifications, getUserNotifications, getUnreadCount,
    addExam, updateExam, deleteExam, getExamById, getExamsByWebinar,
    addExamResult, getExamResult, getUserExamResults, getExamResults,
    addFeedback, updateFeedback, deleteFeedback, getFeedbacksByWebinar, getFeedbacksByUser, getFeedbacksByExam
  }), [webinars, users, registrations, resources, liveSessions, chatMessages, polls, notifications, exams, examResults, feedbacks, isSyncing]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};