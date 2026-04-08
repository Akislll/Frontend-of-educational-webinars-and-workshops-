import React from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import {
  Calendar,
  Clock,
  Users,
  DollarSign,
  Award,
  Download,
  ArrowLeft,
  CheckCircle,
  Radio,
  Video
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import ThemeToggle from '../components/ThemeToggle';
import WebinarCard from '../components/WebinarCard';
import { formatDate, formatTime, calculateAvailableSeats } from '../utils/helpers';

const WebinarDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { webinars, addRegistration, cancelRegistration, isUserRegistered, getResourcesByWebinar } = useData();
  const { currentUser, isAuthenticated } = useAuth();
  const toast = useToast();

  const webinar = webinars.find((w) => String(w.id) === String(id));
  const webinarResources = getResourcesByWebinar(id);
  const isRegistered = isAuthenticated && isUserRegistered(currentUser?.id, id);
  const availableSeats = webinar ? calculateAvailableSeats(webinar.seats, webinar.registeredCount) : 0;
  const relatedWebinars = webinars
    .filter((w) => String(w.id) !== String(id) && w.category === webinar?.category)
    .slice(0, 3);
  const isLive = webinar?.status === 'live';

  if (!webinar) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">Webinar Not Found</h1>
          <Link to="/" className="text-blue-600 dark:text-blue-400 hover:underline">
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (availableSeats === 0) {
      toast.error('Sorry, this webinar is full!');
      return;
    }

    try {
      await addRegistration({
        userId: currentUser.id,
        webinarId: webinar.id
      });
      toast.success('Successfully registered! Reminder emails will be sent before the webinar.');
    } catch (error) {
      toast.error(error.message || 'Failed to register for webinar');
    }
  };

  const handleCancel = async () => {
    try {
      await cancelRegistration(currentUser.id, webinar.id);
      toast.success('Registration cancelled!');
    } catch (error) {
      toast.error(error.message || 'Failed to cancel registration');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="relative h-96 rounded-2xl overflow-hidden mb-8">
          <img
            src={webinar.imageUrl}
            alt={webinar.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-8">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="px-3 py-1 bg-blue-600 text-white text-sm rounded-full">
                {webinar.category}
              </span>
              <span className="px-3 py-1 bg-purple-600 text-white text-sm rounded-full">
                {webinar.level}
              </span>
              {webinar.price === 0 && (
                <span className="px-3 py-1 bg-green-600 text-white text-sm rounded-full">
                  Free
                </span>
              )}
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">{webinar.title}</h1>
            <p className="text-lg text-white/90">by {webinar.instructor}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                About This Webinar
              </h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {webinar.description}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                Webinar Details
              </h2>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Date</p>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {formatDate(webinar.date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Time & Duration</p>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {formatTime(webinar.time)} ({webinar.duration} min)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Available Seats</p>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {availableSeats} / {webinar.seats}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Award className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Level</p>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {webinar.level}
                    </p>
                  </div>
                </div>
              </div>

              {(webinar.meetingPlatform || webinar.meetingUrl) && (
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700 space-y-4">
                  {webinar.meetingPlatform && (
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Platform</p>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {webinar.meetingPlatform}
                      </p>
                    </div>
                  )}

                  {isRegistered && webinar.meetingUrl && (
                    <a
                      href={webinar.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition-colors"
                    >
                      <Video className="w-5 h-5" />
                      Join Webinar
                    </a>
                  )}

                  {!isRegistered && webinar.meetingUrl && (
                    <p className="text-sm text-amber-600 dark:text-amber-400">
                      Register to access the webinar join link.
                    </p>
                  )}

                  {webinar.hostNotes && (
                    <div className="p-4 rounded-xl bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                        Joining Instructions
                      </h3>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {webinar.hostNotes}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {webinar.tags && webinar.tags.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {webinar.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 text-sm rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {webinarResources.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                  Resources
                </h2>
                <div className="space-y-3">
                  {webinarResources.map((resource) => (
                    <div
                      key={resource.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-slate-700/50 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Download className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">
                            {resource.title}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {resource.type} • {resource.fileSize}
                          </p>
                        </div>
                      </div>
                      <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {isLive && isRegistered && (
              <div className="bg-gradient-to-br from-red-600 to-pink-600 rounded-xl p-6 text-white shadow-xl animate-pulse">
                <div className="flex items-center gap-2 mb-3">
                  <Radio className="w-6 h-6 fill-current" />
                  <span className="text-lg font-bold">LIVE NOW</span>
                </div>
                <p className="text-white/90 mb-4">
                  This webinar is currently live! Join now to participate.
                </p>
                <button
                  onClick={() => navigate(`/live-session/${webinar.id}`)}
                  className="w-full py-3 px-4 rounded-lg bg-white text-red-600 hover:bg-gray-100 font-bold transition-colors flex items-center justify-center gap-2 shadow-lg"
                >
                  <Video className="w-5 h-5" />
                  Join Live Session
                </button>
              </div>
            )}

            {isLive && !isRegistered && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-6 border-2 border-yellow-400 dark:border-yellow-600">
                <div className="flex items-center gap-2 mb-3">
                  <Radio className="w-6 h-6 text-yellow-600 dark:text-yellow-400 fill-current animate-pulse" />
                  <span className="text-lg font-bold text-yellow-900 dark:text-yellow-100">LIVE NOW</span>
                </div>
                <p className="text-yellow-800 dark:text-yellow-200 mb-4">
                  This webinar is live! Register now to join the session.
                </p>
              </div>
            )}

            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6 sticky top-24">
              {webinar.price > 0 && (
                <div className="mb-6 pb-6 border-b border-gray-200 dark:border-slate-700">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-2">
                    <DollarSign className="w-5 h-5" />
                    <span className="text-sm">Price</span>
                  </div>
                  <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    ${webinar.price}
                  </p>
                </div>
              )}

              {isRegistered ? (
                <>
                  <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-4 p-3 rounded-xl bg-green-50 dark:bg-green-900/20">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-medium">You're registered!</span>
                  </div>

                  {webinar.meetingUrl && (
                    <a
                      href={webinar.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors mb-3"
                    >
                      <Video className="w-5 h-5" />
                      Join Webinar
                    </a>
                  )}

                  <button
                    onClick={handleCancel}
                    className="w-full py-3 rounded-xl font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                  >
                    Cancel Registration
                  </button>
                </>
              ) : (
                <button
                  onClick={handleRegister}
                  disabled={availableSeats === 0}
                  className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg shadow-blue-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {availableSeats === 0 ? 'Webinar Full' : 'Register Now'}
                </button>
              )}

              <div className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
                {availableSeats} seats remaining
              </div>
            </div>
          </div>
        </div>

        {relatedWebinars.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
              Related Webinars
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedWebinars.map((w) => (
                <WebinarCard key={w.id} webinar={w} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebinarDetailsPage;