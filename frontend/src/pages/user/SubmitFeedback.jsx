import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Star, MessageSquare, Award, Send, CheckCircle2, X } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/useToast';
import UserLayout from '../../layouts/UserLayout';
import RatingStars from '../../components/RatingStars';
import CustomCaptcha from '../../components/CustomCaptcha';

const SubmitFeedback = () => {
  const [searchParams] = useSearchParams();
  const webinarId = searchParams.get('webinarId');
  const navigate = useNavigate();
  const toast = useToast();
  const recaptchaRef = useRef(null);
  const { currentUser } = useAuth();
  const { 
    webinars, 
    registrations, 
    feedbacks,
    addFeedback,
    getFeedbacksByWebinar,
    getWebinarById
  } = useData();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [requestCertificate, setRequestCertificate] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [captchaToken, setCaptchaToken] = useState(null);

  const webinar = getWebinarById(webinarId);
  const isRegistered = registrations.some(
    r => r.userId === currentUser.id && String(r.webinarId) === String(webinarId)
  );
  const existingFeedback = feedbacks.find(
    f => f.userId === currentUser.id && String(f.webinarId) === String(webinarId)
  );

  useEffect(() => {
    if (!webinarId || !webinar) {
      toast.error('Invalid webinar');
      navigate('/user/dashboard');
    } else if (!isRegistered) {
      toast.error('You must be registered for this webinar to submit feedback');
      navigate('/user/dashboard');
    }
  }, [webinarId, webinar, isRegistered]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    
    if (comment.trim().length < 10) {
      toast.error('Please provide detailed feedback (at least 10 characters)');
      return;
    }
    
    if (!captchaToken) {
      toast.error('Please complete the security verification');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
      
      addFeedback({
        webinarId,
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        rating,
        comment: comment.trim(),
        requestCertificate,
        status: 'pending'
      });
      
      setShowSuccess(true);
      toast.success('Feedback submitted successfully!');
      
      // Reset form after showing success
      setTimeout(() => {
        navigate('/user/my-feedback');
      }, 2000);
    } catch (error) {
      toast.error('Failed to submit feedback');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!webinar) return null;
  
  if (existingFeedback) {
    return (
      <UserLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <Award className="w-6 h-6 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  Feedback Already Submitted
                </h3>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  You have already submitted feedback for this webinar.
                </p>
                <button
                  onClick={() => navigate('/user/my-feedback')}
                  className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors"
                >
                  View My Feedback
                </button>
              </div>
            </div>
          </div>
        </div>
      </UserLayout>
    );
  }

  if (showSuccess) {
    return (
      <UserLayout>
        <div className="max-w-2xl mx-auto">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 p-12 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-600 to-green-400 rounded-full mb-6">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Thank You!
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-2">
              Your feedback has been submitted successfully.
            </p>
            <p className="text-gray-500 dark:text-gray-500 mb-8">
              We appreciate your time and input!
            </p>
            {requestCertificate && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
                <p className="text-blue-800 dark:text-blue-300 font-medium">
                  Your certificate request has been noted. It will be processed soon.
                </p>
              </div>
            )}
            <button
              onClick={() => navigate('/user/my-feedback')}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg"
            >
              View My Feedback
            </button>
          </div>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Submit Feedback
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Share your experience and help us improve
          </p>
        </div>

        {/* Webinar Info Card */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
            {webinar.title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Instructor: {webinar.instructor}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Date: {webinar.date} at {webinar.time}
          </p>
        </div>

        {/* Feedback Form */}
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-8 space-y-6">
          {/* Rating Section */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <Star className="w-5 h-5 text-yellow-500" />
              Rate this webinar *
            </label>
            <div className="flex items-center gap-4">
              <RatingStars
                rating={rating}
                onRate={setRating}
                size="lg"
              />
              {rating > 0 && (
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {rating === 5 && '🌟 Excellent!'}
                  {rating === 4 && '😊 Very Good'}
                  {rating === 3 && '👍 Good'}
                  {rating === 2 && '😐 Fair'}
                  {rating === 1 && '👎 Needs Improvement'}
                </span>
              )}
            </div>
          </div>

          {/* Comment Section */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <MessageSquare className="w-5 h-5 text-blue-500" />
              Your Feedback *
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts about the webinar, instructor, content quality, delivery, and any suggestions for improvement..."
              rows={6}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              required
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {comment.length} characters (minimum 10 required)
            </p>
          </div>

          {/* Certificate Request */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-6">
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={requestCertificate}
                onChange={(e) => setRequestCertificate(e.target.checked)}
                className="mt-1 w-5 h-5 text-purple-600 bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600 rounded focus:ring-2 focus:ring-purple-500 cursor-pointer"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    Request Certificate of Completion
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Check this box to request a certificate for attending this webinar. The certificate will be reviewed and issued if eligible.
                </p>
              </div>
            </label>
          </div>

          {/* ReCaptcha */}
          <div>
            <CustomCaptcha
              ref={recaptchaRef}
              onChange={setCaptchaToken}
              onExpired={() => setCaptchaToken(null)}
            />
          </div>

          {/* Submit Button */}
          <div className="flex items-center gap-4 pt-4">
            <button
              type="submit"
              disabled={isSubmitting || rating === 0 || comment.trim().length < 10 || !captchaToken}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-blue-600 disabled:hover:to-blue-500"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>Submit Feedback</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/user/registrations')}
              className="px-6 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>

        {/* Info Box */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
          <p className="text-sm text-blue-800 dark:text-blue-300">
            <strong>Note:</strong> Your honest feedback helps us improve our webinars and provide better learning experiences. All feedback is anonymous to other users.
          </p>
        </div>
      </div>
    </UserLayout>
  );
};

export default SubmitFeedback;