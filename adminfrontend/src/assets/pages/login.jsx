import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate(); // <- useNavigate hook

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    // client-side validation
    const newErrors = {};
    if (!form.email) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = 'Enter a valid email';
    if (!form.password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    if (Object.keys(newErrors).length) {
      setLoading(false);
      return;
    }
    try {
      const response = await axios.post('/api/user/admin', form);
      localStorage.setItem('adminToken', response.data.token); // save token
      setMessage({ type: 'success', text: response.data.message });

      // redirect to dashboard after login
      navigate('/admin');
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Login failed',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>

      <div
        className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8"
        style={{ background: "linear-gradient(140deg, #FDAB9F 24%, #F7EB94 100%)" }}
      >
        <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
          {/* LEFT PANEL */}
          <div className="hidden md:flex md:w-2/2 flex-col justify-center items-center bg-amber-100 p-10">
            <h2 className="text-4xl font-bold text-blue-900 mb-4">Evently Admin</h2>
            <p className="text-gray-800 text-lg text-center">
              Manage all your events, tickets, and registrations from one central platform.
            </p>
          </div>

          {/* FORM PANEL */}
          <div className="p-8 md:p-12 flex items-center justify-center">
            <div className="w-full max-w-md">
              <h2 className="text-3xl font-extrabold text-blue-900 mb-2">
                Admin Login
              </h2>
              <p className="text-gray-700 mb-6">
                Sign in to access your dashboard and manage events.
              </p>

              {/* MESSAGE */}
              {message && (
                <div
                  className={`mb-4 p-3 rounded ${
                    message.type === 'error'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  {message.text}
                </div>
              )}

              {/* FORM */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <input
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Email"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-amber-400 focus:border-amber-400 outline-none"
                    required
                  />
                  {errors.email && <span className="text-red-600 text-sm mt-1 block">{errors.email}</span>}
                </div>
                <div>
                  <input
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Password"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-amber-400 focus:border-amber-400 outline-none"
                    required
                  />
                  {errors.password && <span className="text-red-600 text-sm mt-1 block">{errors.password}</span>}
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-lg bg-amber-400 text-blue-900 font-semibold hover:bg-yellow-400 transition disabled:opacity-50"
                >
                  {loading ? 'Logging in...' : 'Login'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
