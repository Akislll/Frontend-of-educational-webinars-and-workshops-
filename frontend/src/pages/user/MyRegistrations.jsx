import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/useToast';
import UserLayout from '../../layouts/UserLayout';
import WebinarCard from '../../components/WebinarCard';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';

const MyRegistrations = () => {
  const { webinars, registrations, cancelRegistration } = useData();
  const { currentUser } = useAuth();
  const toast = useToast();

  const [cancelConfirm, setCancelConfirm] = useState(null);

  const myRegistrations = registrations.filter(r => r.userId === currentUser.id);
  const registeredWebinars = webinars.filter(w =>
    myRegistrations.some(r => r.webinarId === w.id)
  );

  const handleCancel = (webinarId) => {
    cancelRegistration(currentUser.id, webinarId);
    toast.success('Registration cancelled successfully!');
    setCancelConfirm(null);
  };

  return (
    <UserLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            My Registrations
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your webinar registrations
          </p>
        </div>

        {registeredWebinars.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {registeredWebinars.map(webinar => (
              <div key={webinar.id} className="relative">
                <WebinarCard webinar={webinar} />
                <button
                  onClick={() => setCancelConfirm(webinar)}
                  className="absolute top-4 right-4 p-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors shadow-lg"
                  title="Cancel registration"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-12">
            <EmptyState
              icon={X}
              title="No registrations yet"
              description="Browse webinars and register to start learning"
              action={
                <a
                  href="/user/browse"
                  className="px-4 py-2 rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-colors inline-block"
                >
                  Browse Webinars
                </a>
              }
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!cancelConfirm}
        onClose={() => setCancelConfirm(null)}
        onConfirm={() => handleCancel(cancelConfirm.id)}
        title="Cancel Registration"
        message={`Are you sure you want to cancel your registration for "${cancelConfirm?.title}"?`}
        confirmText="Cancel Registration"
        variant="warning"
      />
    </UserLayout>
  );
};

export default MyRegistrations;
