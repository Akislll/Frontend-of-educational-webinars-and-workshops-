import { createBrowserRouter, Navigate, Outlet } from 'react-router';
import { useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

// Root layout component that provides context
function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <Outlet />
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import WebinarDetailsPage from './pages/WebinarDetailsPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ProfilePage from './pages/ProfilePage';
import AccessDeniedPage from './pages/AccessDeniedPage';
import LiveSessionPage from './pages/LiveSessionPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageWebinars from './pages/admin/ManageWebinars';
import ManageUsers from './pages/admin/ManageUsers';
import ManageRegistrations from './pages/admin/ManageRegistrations';
import ManageResources from './pages/admin/ManageResources';
import AdminSettings from './pages/admin/AdminSettings';
import ManageExams from './pages/admin/ManageExams';
import ManageFeedback from './pages/admin/ManageFeedback';

// User Pages
import UserDashboard from './pages/user/UserDashboard';
import BrowseWebinars from './pages/user/BrowseWebinars';
import MyRegistrations from './pages/user/MyRegistrations';
import MyResources from './pages/user/MyResources';
import UserProfile from './pages/user/UserProfile';
import UserSettings from './pages/user/UserSettings';
import LiveWebinarViewer from './pages/user/LiveWebinarViewer';
import TakeExam from './pages/user/TakeExam';
import ExamResult from './pages/user/ExamResult';
import SubmitFeedback from './pages/user/SubmitFeedback';
import MyFeedback from './pages/user/MyFeedback';

import NotFound from './pages/NotFound';

// Protected Route Wrapper
function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/access-denied" replace />;
  }

  return children;
}

// Public Only Route (redirect if authenticated)
function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/user/dashboard'} replace />;
  }

  return children;
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Oops! Something went wrong
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Please refresh the page or try again later.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
          >
            Refresh Page
          </button>
        </div>
      </div>
    ),
    children: [
      {
        path: '/',
        element: <LandingPage />
      },
      {
        path: '/login',
        element: (
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        )
      },
      {
        path: '/register',
        element: (
          <PublicOnlyRoute>
            <RegisterPage />
          </PublicOnlyRoute>
        )
      },
      {
        path: '/webinar/:id',
        element: <WebinarDetailsPage />
      },
      {
        path: '/forgot-password',
        element: (
          <PublicOnlyRoute>
            <ForgotPasswordPage />
          </PublicOnlyRoute>
        )
      },
      {
        path: '/reset-password/:token',
        element: (
          <PublicOnlyRoute>
            <ResetPasswordPage />
          </PublicOnlyRoute>
        )
      },
      {
        path: '/profile',
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        )
      },
      {
        path: '/access-denied',
        element: <AccessDeniedPage />
      },
      {
        path: '/live-session/:id',
        element: (
          <ProtectedRoute>
            <LiveSessionPage />
          </ProtectedRoute>
        )
      },
      // Admin Routes
      {
        path: '/admin/dashboard',
        element: (
          <ProtectedRoute requireAdmin>
            <AdminDashboard />
          </ProtectedRoute>
        )
      },
      {
        path: '/admin/webinars',
        element: (
          <ProtectedRoute requireAdmin>
            <ManageWebinars />
          </ProtectedRoute>
        )
      },
      {
        path: '/admin/users',
        element: (
          <ProtectedRoute requireAdmin>
            <ManageUsers />
          </ProtectedRoute>
        )
      },
      {
        path: '/admin/registrations',
        element: (
          <ProtectedRoute requireAdmin>
            <ManageRegistrations />
          </ProtectedRoute>
        )
      },
      {
        path: '/admin/resources',
        element: (
          <ProtectedRoute requireAdmin>
            <ManageResources />
          </ProtectedRoute>
        )
      },
      {
        path: '/admin/settings',
        element: (
          <ProtectedRoute requireAdmin>
            <AdminSettings />
          </ProtectedRoute>
        )
      },
      {
        path: '/admin/exams',
        element: (
          <ProtectedRoute requireAdmin>
            <ManageExams />
          </ProtectedRoute>
        )
      },
      {
        path: '/admin/feedback',
        element: (
          <ProtectedRoute requireAdmin>
            <ManageFeedback />
          </ProtectedRoute>
        )
      },
      // User Routes
      {
        path: '/user/dashboard',
        element: (
          <ProtectedRoute>
            <UserDashboard />
          </ProtectedRoute>
        )
      },
      {
        path: '/user/browse',
        element: (
          <ProtectedRoute>
            <BrowseWebinars />
          </ProtectedRoute>
        )
      },
      {
        path: '/user/registrations',
        element: (
          <ProtectedRoute>
            <MyRegistrations />
          </ProtectedRoute>
        )
      },
      {
        path: '/user/resources',
        element: (
          <ProtectedRoute>
            <MyResources />
          </ProtectedRoute>
        )
      },
      {
        path: '/user/profile',
        element: (
          <ProtectedRoute>
            <UserProfile />
          </ProtectedRoute>
        )
      },
      {
        path: '/user/settings',
        element: (
          <ProtectedRoute>
            <UserSettings />
          </ProtectedRoute>
        )
      },
      {
        path: '/user/live-webinar/:id',
        element: (
          <ProtectedRoute>
            <LiveWebinarViewer />
          </ProtectedRoute>
        )
      },
      {
        path: '/user/take-exam/:id',
        element: (
          <ProtectedRoute>
            <TakeExam />
          </ProtectedRoute>
        )
      },
      {
        path: '/user/exam-result/:id',
        element: (
          <ProtectedRoute>
            <ExamResult />
          </ProtectedRoute>
        )
      },
      {
        path: '/user/submit-feedback',
        element: (
          <ProtectedRoute>
            <SubmitFeedback />
          </ProtectedRoute>
        )
      },
      {
        path: '/user/my-feedback',
        element: (
          <ProtectedRoute>
            <MyFeedback />
          </ProtectedRoute>
        )
      },
      {
        path: '*',
        element: <NotFound />
      }
    ]
  }
]);
