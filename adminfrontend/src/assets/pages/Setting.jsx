import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function SettingsPage() {
  const [profile, setProfile] = useState({ name: '', email: '' });
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [notifications, setNotifications] = useState({ registration: true, ticket: true });
  const [config, setConfig] = useState({ maxTickets: 100, defaultEventVisibility: 'public' });
  const [loading, setLoading] = useState(true);
  const [errorsProfile, setErrorsProfile] = useState({});
  const [errorsPassword, setErrorsPassword] = useState({});
  const [errorsConfig, setErrorsConfig] = useState({});

  useEffect(() => {
    async function fetchSettings() {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await axios.get('/api/admin/profile', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfile(res.data.profile || { name: '', email: '' });
        setNotifications(res.data.notifications || { registration: true, ticket: true });
        setConfig(res.data.config || { maxTickets: 100, defaultEventVisibility: 'public' });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
  };

  const handleNotificationsChange = (e) => {
    const { name, checked } = e.target;
    setNotifications((prev) => ({ ...prev, [name]: checked }));
  };

  const handleConfigChange = (e) => {
    const { name, value } = e.target;
    setConfig((prev) => ({ ...prev, [name]: value }));
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!profile.name) newErrors.name = 'Name is required';
    if (!profile.email) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) newErrors.email = 'Enter a valid email';
    setErrorsProfile(newErrors);
    if (Object.keys(newErrors).length) return;
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put('/api/admin/profile', profile, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Profile updated!');
    } catch (err) {
      console.error(err);
      alert('Failed to update profile.');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!passwords.oldPassword) newErrors.oldPassword = 'Old password required';
    if (!passwords.newPassword) newErrors.newPassword = 'New password required';
    else if (passwords.newPassword.length < 8) newErrors.newPassword = 'Password must be at least 8 characters long';
    if (passwords.newPassword !== passwords.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    setErrorsPassword(newErrors);
    if (Object.keys(newErrors).length) return;
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put('/api/admin/change-password', passwords, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Password changed!');
      setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      console.error(err);
      alert('Failed to change password.');
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!Number.isInteger(Number(config.maxTickets)) || Number(config.maxTickets) <= 0) newErrors.maxTickets = 'Must be a positive integer';
    setErrorsConfig(newErrors);
    if (Object.keys(newErrors).length) return;
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put('/api/admin/settings', { notifications, config }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Settings updated!');
    } catch (err) {
      console.error(err);
      alert('Failed to save settings.');
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="space-y-8">
      {/* Profile */}
      <div className="bg-white p-6 rounded-lg shadow max-w-xl">
        <h2 className="text-xl font-bold mb-4">Profile</h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <div>
            <label className="block text-gray-700">Name</label>
            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleProfileChange}
              className="mt-1 p-2 w-full border rounded"
              required
            />
            {errorsProfile.name && <span className="text-red-600 text-sm mt-1 block">{errorsProfile.name}</span>}
          </div>
          <div>
            <label className="block text-gray-700">Email</label>
            <input
              type="email"
              name="email"
              value={profile.email}
              onChange={handleProfileChange}
              className="mt-1 p-2 w-full border rounded"
              required
            />
            {errorsProfile.email && <span className="text-red-600 text-sm mt-1 block">{errorsProfile.email}</span>}
          </div>
          <button type="submit" className="bg-blue-900 text-white px-4 py-2 rounded hover:bg-blue-800 transition">
            Save Profile
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-white p-6 rounded-lg shadow max-w-xl">
        <h2 className="text-xl font-bold mb-4">Change Password</h2>
        <form onSubmit={changePassword} className="space-y-4">
          <div>
            <label className="block text-gray-700">Old Password</label>
            <input
              type="password"
              name="oldPassword"
              value={passwords.oldPassword}
              onChange={handlePasswordChange}
              className="mt-1 p-2 w-full border rounded"
              required
            />
            {errorsPassword.oldPassword && <span className="text-red-600 text-sm mt-1 block">{errorsPassword.oldPassword}</span>}
          </div>
          <div>
            <label className="block text-gray-700">New Password</label>
            <input
              type="password"
              name="newPassword"
              value={passwords.newPassword}
              onChange={handlePasswordChange}
              className="mt-1 p-2 w-full border rounded"
              required
            />
            {errorsPassword.newPassword && <span className="text-red-600 text-sm mt-1 block">{errorsPassword.newPassword}</span>}
          </div>
          <div>
            <label className="block text-gray-700">Confirm New Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={passwords.confirmPassword}
              onChange={handlePasswordChange}
              className="mt-1 p-2 w-full border rounded"
              required
            />
            {errorsPassword.confirmPassword && <span className="text-red-600 text-sm mt-1 block">{errorsPassword.confirmPassword}</span>}
          </div>
          <button type="submit" className="bg-blue-900 text-white px-4 py-2 rounded hover:bg-blue-800 transition">
            Change Password
          </button>
        </form>
      </div>

      {/* Notifications & Config */}
      <div className="bg-white p-6 rounded-lg shadow max-w-xl">
        <h2 className="text-xl font-bold mb-4">Notifications & App Settings</h2>
        <form onSubmit={saveSettings} className="space-y-4">
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="registration"
                checked={notifications.registration}
                onChange={handleNotificationsChange}
                className="w-4 h-4"
              />
              Registration Notifications
            </label>
          </div>
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="ticket"
                checked={notifications.ticket}
                onChange={handleNotificationsChange}
                className="w-4 h-4"
              />
              Ticket Notifications
            </label>
          </div>
          <div>
            <label className="block text-gray-700">Max Tickets per Event</label>
            <input
              type="number"
              name="maxTickets"
              value={config.maxTickets}
              onChange={handleConfigChange}
              className="mt-1 p-2 w-full border rounded"
            />
            {errorsConfig.maxTickets && <span className="text-red-600 text-sm mt-1 block">{errorsConfig.maxTickets}</span>}
          </div>
          <div>
            <label className="block text-gray-700">Default Event Visibility</label>
            <select
              name="defaultEventVisibility"
              value={config.defaultEventVisibility}
              onChange={handleConfigChange}
              className="mt-1 p-2 w-full border rounded"
            >
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>
          <button type="submit" className="bg-blue-900 text-white px-4 py-2 rounded hover:bg-blue-800 transition">
            Save Settings
          </button>
        </form>
      </div>
    </div>
  );
}
