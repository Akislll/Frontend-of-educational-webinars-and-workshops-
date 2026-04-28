import React, { useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, CheckCircle, Mail, Video } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ThemeToggle from '../components/ThemeToggle';
import CustomCaptcha from '../components/CustomCaptcha';
import { api } from '../services/api';

const ForgotPasswordPage = () => {
  const toast = useToast();
  const recaptchaRef = useRef(null);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState(null);
  const [responseData, setResponseData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!captchaToken) {
      toast.error('Please complete the security verification');
      return;
    }

    setLoading(true);
    try {
      const data = await api.post('/api/auth/forgot-password', { email }, false);
      setResponseData(data);
      toast.success('Reset instructions generated successfully');
    } catch (error) {
      toast.error(error.message);
      recaptchaRef.current?.reset();
      setCaptchaToken(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center p-6">
      <div className="absolute top-6 right-6"><ThemeToggle /></div>
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8">
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <Video className="w-7 h-7 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">EduWeb Connect</span>
            </div>
          </div>

          {!responseData ? (
            <>
              <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Forgot Password?</h1>
                <p className="text-gray-600 dark:text-gray-400">Enter your email and the backend will generate a reset token.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                <CustomCaptcha ref={recaptchaRef} onChange={setCaptchaToken} onExpired={() => setCaptchaToken(null)} />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg shadow-blue-600/30 disabled:opacity-50"
                >
                  {loading ? 'Generating...' : 'Generate Reset Token'}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Reset Token Generated</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4">Use this token on the reset password page.</p>
              <div className="rounded-xl bg-gray-100 dark:bg-slate-700 p-4 break-all text-sm text-gray-900 dark:text-gray-100">
                {responseData.token}
              </div>
            </div>
          )}

          <div className="text-center">
            <Link to="/login" className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center justify-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
