import React from 'react';
import { Settings as SettingsIcon, Moon, Sun, Bell, Shield } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import ThemeToggle from '../common/ThemeToggle';

export default function Settings() {
  const { isDark } = useTheme();

  const settingsGroups = [
    {
      title: 'Appearance',
      icon: isDark ? Moon : Sun,
      settings: [
        {
          label: 'Theme',
          description: 'Switch between light and dark mode',
          component: <ThemeToggle />
        }
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      settings: [
        {
          label: 'Email Notifications',
          description: 'Receive notifications via email',
          component: (
            <input
              type="checkbox"
              defaultChecked
              className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500 dark:focus:ring-indigo-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
            />
          )
        },
        {
          label: 'Push Notifications',
          description: 'Receive push notifications in your browser',
          component: (
            <input
              type="checkbox"
              className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500 dark:focus:ring-indigo-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
            />
          )
        }
      ]
    },
    {
      title: 'Security',
      icon: Shield,
      settings: [
        {
          label: 'Two-Factor Authentication',
          description: 'Add an extra layer of security to your account',
          component: (
            <button className="text-sm text-indigo-600 dark:text-emerald-400 hover:text-indigo-500 dark:hover:text-emerald-300">
              Enable
            </button>
          )
        },
        {
          label: 'Active Sessions',
          description: 'View and manage your active sessions',
          component: (
            <button className="text-sm text-indigo-600 dark:text-emerald-400 hover:text-indigo-500 dark:hover:text-emerald-300">
              Manage
            </button>
          )
        }
      ]
    }
  ];

  return (
    <div className="max-w-4xl">
      <div className="flex items-center space-x-3 mb-6">
        <SettingsIcon className="w-6 h-6 text-indigo-600 dark:text-emerald-500" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h2>
      </div>

      <div className="space-y-6">
        {settingsGroups.map((group, index) => {
          const Icon = group.icon;
          return (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-3">
                  <Icon className="w-5 h-5 text-indigo-600 dark:text-emerald-500" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">{group.title}</h3>
                </div>
              </div>
              
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {group.settings.map((setting, settingIndex) => (
                  <div key={settingIndex} className="p-6 flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                        {setting.label}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {setting.description}
                      </p>
                    </div>
                    <div className="ml-4">
                      {setting.component}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}