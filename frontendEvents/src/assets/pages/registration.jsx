import React, { useState } from 'react'
import Header from '../../components/Header'
import Footer from '../../components/Footer'

export default function Registration() {
  const [mode, setMode] = useState('signup')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [errors, setErrors] = useState({})

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    // clear field error as user types
    setErrors(prev => ({ ...prev, [name]: undefined }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    // client-side validation
    const newErrors = {}
    if (mode === 'signup' && !form.name) newErrors.name = 'Full name is required'
    if (!form.email) newErrors.email = 'Email is required'
      else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(form.email)) {
        newErrors.email = 'Enter a valid email';
      }
    if (!form.password) newErrors.password = 'Password is required'
    else if (form.password.length < 8) newErrors.password = 'Password must be at least 8 characters'
    setErrors(newErrors)
    if (Object.keys(newErrors).length) {
      setLoading(false)
      return
    }
    try {
      const endpoint = mode === 'signup' ? '/api/user/register' : '/api/user/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) {
        // Custom password mismatch handling for login
        if (mode === 'login' && (data.message?.toLowerCase().includes('password') || data.message?.toLowerCase().includes('incorrect'))) {
          setMessage({ type: 'error', text: 'Email or password incorrect' });
        } else {
          setMessage({ type: 'error', text: data.message || 'Something went wrong' });
        }
      } else {
        if (mode === 'login' && data.token) {
          localStorage.setItem('authToken', data.token);
          console.log('Token saved:', data.token);
        }

        if (mode === 'signup') {
          setMessage({ type: 'success', text: 'Registration is successful! You can now login' });
          // Switch to login after 20 seconds
          setTimeout(() => {
            setMode('login');
            setMessage(null);
            setForm({ name: '', email: '', password: '' });
          }, 2000);
        } else {
          setMessage({ type: 'success', text: 'Login successful!' });
          // Show success for 2 seconds, then redirect
          setTimeout(() => {
            window.location.href = '/events'; // adjust as needed
          }, 2000);
        }
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Server error. Try again later.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />

      <div
        className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8"
        style={{ background: "linear-gradient(140deg, #FDAB9F 24%, #F7EB94 100%)" }}
      >
        <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
          {/* LEFT PANEL */}
          <div className="hidden md:flex md:w-2/2 flex-col justify-center items-center bg-amber-100 p-10">
            <h2 className="text-4xl font-bold text-blue-900 mb-4">Evently</h2>
            <p className="text-gray-800 text-lg">
              Capture Moments, Create Memories. Organize events, invite guests, manage vendors, and track budgets from one central platform.
            </p>
          </div>

          {/* FORM PANEL */}
          <div className="p-8 md:p-12 flex items-center justify-center">
            <div className="w-full max-w-md">
              <h2 className="text-3xl font-extrabold text-blue-900 mb-2">
                {mode === 'signup' ? 'Create Your Account' : 'Sign In'}
              </h2>
              <p className="text-gray-700 mb-6">
                {mode === 'signup' ? 'Sign up to manage your events effortlessly' : 'Sign in to access your dashboard'}
              </p>

              {/* Mode Toggle */}
              <div className="flex mb-6 border rounded-lg overflow-hidden shadow-sm">
                <button
                  onClick={() => { setMode('signup'); setErrors({}); setMessage(null); }}
                  className={`flex-1 py-2 text-center font-semibold transition ${
                    mode === 'signup' ? 'bg-amber-400 text-blue-900' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Sign Up
                </button>
                <button
                  onClick={() => { setMode('login'); setErrors({}); setMessage(null); }}
                  className={`flex-1 py-2 text-center font-semibold transition ${
                    mode === 'login' ? 'bg-amber-400 text-blue-900' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Log In
                </button>
              </div>

              {/* MESSAGE */}
              {message && (
                <div
                  className={`mb-4 p-3 rounded ${
                    message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                  }`}
                >
                  {message.text}
                </div>
              )}

              {/* FORM */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'signup' && (
                  <div>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Full Name"
                      className="w-full px-4 py-2 border rounded-lg focus:ring-amber-400 focus:border-amber-400 outline-none"
                    />
                    {errors.name && <span className="text-red-600 text-sm mt-1 block">{errors.name}</span>}
                  </div>
                )}

                <div>
                  <input
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Email"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-amber-400 focus:border-amber-400 outline-none"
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
                  />
                  {errors.password && <span className="text-red-600 text-sm mt-1 block">{errors.password}</span>}
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-lg bg-amber-400 text-blue-900 font-semibold hover:bg-yellow-400 transition disabled:opacity-50"
                >
                  {loading ? 'Please wait...' : mode === 'signup' ? 'Create Account' : 'Sign In'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
