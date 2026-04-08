import React from 'react';
import { Settings as SettingsIcon, Bell, Lock, Database } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';

const AdminSettings = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your platform settings and preferences
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30">
                <Bell className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  Notifications
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Manage email and push notification preferences
                </p>
                <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                  Configure →
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/30">
                <Lock className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  Security
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Update password and security settings
                </p>
                <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                  Manage →
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/30">
                <Database className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  Data Management
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Export, backup, and manage your data
                </p>
                <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                  View Options →
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-orange-100 dark:bg-orange-900/30">
                <SettingsIcon className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  General Settings
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Platform name, branding, and appearance
                </p>
                <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                  Customize →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
