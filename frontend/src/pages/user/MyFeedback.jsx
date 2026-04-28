import React from 'react';
import { Link } from 'react-router';
import { MessageSquare, Star, Calendar, Award, CheckCircle, Clock, Edit } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import UserLayout from '../../layouts/UserLayout';
import EmptyState from '../../components/EmptyState';
import RatingStars from '../../components/RatingStars';

const MyFeedback = () => {
  const { currentUser } = useAuth();
  const { feedbacks, webinars } = useData();

  const myFeedbacks = feedbacks
    .filter(f => f.userId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: {
        bg: 'bg-yellow-100 dark:bg-yellow-900/30',
        text: 'text-yellow-800 dark:text-yellow-300',
        icon: Clock,
        label: 'Pending Review'
      },
      approved: {
        bg: 'bg-green-100 dark:bg-green-900/30',
        text: 'text-green-800 dark:text-green-300',
        icon: CheckCircle,
        label: 'Approved'
      },
      rejected: {
        bg: 'bg-red-100 dark:bg-red-900/30',
        text: 'text-red-800 dark:text-red-300',
        icon: Clock,
        label: 'Under Review'
      }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <Icon className="w-3.5 h-3.5" />
        {config.label}
      </span>
    );
  };

  return (
    <UserLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              My Feedback
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              View and manage your submitted feedback
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 px-6 py-3">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {myFeedbacks.length}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Total Feedback
              </p>
            </div>
          </div>
        </div>

        {/* Feedback List */}
        {myFeedbacks.length > 0 ? (
          <div className="space-y-4">
            {myFeedbacks.map((feedback) => {
              const webinar = webinars.find(w => String(w.id) === String(feedback.webinarId));
              
              return (
                <div
                  key={feedback.id}
                  className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 hover:shadow-xl transition-all overflow-hidden"
                >
                  <div className="p-6 space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
                          {webinar?.title || 'Unknown Webinar'}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Instructor: {webinar?.instructor || 'N/A'}
                        </p>
                      </div>
                      {getStatusBadge(feedback.status)}
                    </div>

                    {/* Rating */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Your Rating:
                      </span>
                      <RatingStars rating={feedback.rating} readonly size="sm" />
                    </div>

                    {/* Comment */}
                    <div className="bg-gray-50 dark:bg-slate-900 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <MessageSquare className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                            {feedback.comment}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Certificate Request */}
                    {feedback.requestCertificate && (
                      <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                          <Award className="w-4 h-4" />
                          <span className="text-sm font-medium">
                            Certificate Requested
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-slate-700">
                      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <Calendar className="w-4 h-4" />
                        <span>
                          Submitted on {new Date(feedback.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                      {webinar && (
                        <Link
                          to={`/webinar/${webinar.id}`}
                          className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium"
                        >
                          View Webinar
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-12">
            <EmptyState
              icon={MessageSquare}
              title="No feedback submitted yet"
              description="Submit feedback for attended webinars to help us improve"
              action={
                <Link
                  to="/user/registrations"
                  className="px-4 py-2 rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-colors inline-block"
                >
                  View My Registrations
                </Link>
              }
            />
          </div>
        )}
      </div>
    </UserLayout>
  );
};

export default MyFeedback;
