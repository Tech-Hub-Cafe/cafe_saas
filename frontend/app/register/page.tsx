'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import GlassBox from '@/components/common/GlassBox';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const TEMPLATES = [
  { id: 'minimal', name: 'Minimal', description: 'Clean and simple design', icon: '✨' },
  { id: 'modern', name: 'Modern', description: 'Contemporary card-based layout', icon: '🎨' },
  { id: 'classic', name: 'Classic', description: 'Traditional cafe aesthetic', icon: '☕' },
  { id: 'bold', name: 'Bold', description: 'High contrast design', icon: '🔥' },
  { id: 'elegant', name: 'Elegant', description: 'Sophisticated and refined', icon: '💎' },
  { id: 'rustic', name: 'Rustic', description: 'Warm and cozy feeling', icon: '🌾' },
  { id: 'tech', name: 'Tech', description: 'Tech-forward design', icon: '💻' },
  { id: 'vibrant', name: 'Vibrant', description: 'Colorful and energetic', icon: '🌈' },
  { id: 'monochrome', name: 'Monochrome', description: 'Black & white minimalist', icon: '⚫' },
  { id: 'organic', name: 'Organic', description: 'Natural, earthy tones', icon: '🌿' },
];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    owner_email: '',
    cafe_name: '',
    owner_first_name: '',
    owner_last_name: '',
    password: '',
    selected_theme: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.owner_email) {
      setError('Please enter your email address');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleBusinessDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.cafe_name || !formData.password) {
      setError('Please fill in all required fields');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setError('');
    setStep(3);
    // Start AI loading
    setAiLoading(true);
    setTimeout(() => {
      setAiLoading(false);
      setStep(4);
    }, 4000); // 4 seconds for AI "generation"
  };

  const handleThemeSelect = async (themeId: string) => {
    setFormData({ ...formData, selected_theme: themeId });
    setLoading(true);
    setError('');

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
      
      // Register the tenant
      const registerResponse = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cafe_name: formData.cafe_name,
          owner_email: formData.owner_email,
          password: formData.password,
          owner_first_name: formData.owner_first_name,
          owner_last_name: formData.owner_last_name,
        }),
      });

      const registerData = await registerResponse.json();

      if (!registerResponse.ok) {
        throw new Error(registerData.message || 'Registration failed');
      }

      // Login to get token
      const loginResponse = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.owner_email,
          password: formData.password,
        }),
      });

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error(loginData.message || 'Login failed');
      }

      // Store token
      if (loginData.access_token) {
        localStorage.setItem('token', loginData.access_token);
      }

      // Set theme (if theme API exists)
      try {
        await fetch(`${API_URL}/themes`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${loginData.access_token}`,
          },
          body: JSON.stringify({
            template_id: themeId,
          }),
        });
      } catch (themeError) {
        // Theme setting is optional, continue even if it fails
        console.log('Theme setting failed:', themeError);
      }

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#FEFAF4' }}>
      <Header />
      
      <main className="flex-grow pt-28 pb-2 px-0.5">
        <div className="max-w-[98%] mx-auto">
          <div className="max-w-4xl mx-auto">
            <GlassBox className="p-6 lg:p-8">
              {/* Progress Steps */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  {[1, 2, 3, 4].map((stepNum) => (
                    <div key={stepNum} className="flex items-center flex-1">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                          step >= stepNum
                            ? 'bg-lime-400 text-green-800'
                            : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {stepNum}
                      </div>
                      {stepNum < 4 && (
                        <div
                          className={`flex-1 h-1 mx-2 ${
                            step > stepNum ? 'bg-lime-400' : 'bg-gray-200'
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-sm text-green-700">
                  <span>Email</span>
                  <span>Business Details</span>
                  <span>AI Design</span>
                  <span>Choose Theme</span>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {/* Step 1: Email */}
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="text-center mb-6">
                      <h1 className="text-3xl font-bold text-green-800 mb-2">Get Started</h1>
                      <p className="text-green-700">Enter your email to begin</p>
                    </div>

                    {error && (
                      <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                        {error}
                      </div>
                    )}

                    <form onSubmit={handleEmailSubmit} className="space-y-4">
                      <div>
                        <label htmlFor="owner_email" className="block text-sm font-medium text-green-800 mb-1">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          id="owner_email"
                          name="owner_email"
                          required
                          value={formData.owner_email}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          placeholder="your@email.com"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-lime-400 text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-lime-300 transition-colors"
                      >
                        Continue
                      </button>
                    </form>
                  </motion.div>
                )}

                {/* Step 2: Business Details */}
                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="text-center mb-6">
                      <h1 className="text-3xl font-bold text-green-800 mb-2">Business Details</h1>
                      <p className="text-green-700">Tell us about your business</p>
                    </div>

                    {error && (
                      <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                        {error}
                      </div>
                    )}

                    <form onSubmit={handleBusinessDetailsSubmit} className="space-y-4">
                      <div>
                        <label htmlFor="cafe_name" className="block text-sm font-medium text-green-800 mb-1">
                          Business Name *
                        </label>
                        <input
                          type="text"
                          id="cafe_name"
                          name="cafe_name"
                          required
                          value={formData.cafe_name}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          placeholder="Your Cafe/Restaurant Name"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="owner_first_name" className="block text-sm font-medium text-green-800 mb-1">
                            First Name
                          </label>
                          <input
                            type="text"
                            id="owner_first_name"
                            name="owner_first_name"
                            value={formData.owner_first_name}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                            placeholder="John"
                          />
                        </div>
                        <div>
                          <label htmlFor="owner_last_name" className="block text-sm font-medium text-green-800 mb-1">
                            Last Name
                          </label>
                          <input
                            type="text"
                            id="owner_last_name"
                            name="owner_last_name"
                            value={formData.owner_last_name}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                            placeholder="Doe"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="password" className="block text-sm font-medium text-green-800 mb-1">
                          Password *
                        </label>
                        <input
                          type="password"
                          id="password"
                          name="password"
                          required
                          minLength={6}
                          value={formData.password}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          placeholder="Minimum 6 characters"
                        />
                      </div>

                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          className="flex-1 bg-lime-400 text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-lime-300 transition-colors"
                        >
                          Continue
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {/* Step 3: AI Loading */}
                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    className="text-center py-12"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="w-20 h-20 border-4 border-lime-400 border-t-transparent rounded-full mx-auto mb-6"
                    />
                    <h2 className="text-3xl font-bold text-green-800 mb-4">
                      Our AI is creating 10 unique designs for your website
                    </h2>
                    <p className="text-green-700 text-lg">
                      This will take just a moment...
                    </p>
                  </motion.div>
                )}

                {/* Step 4: Theme Selection */}
                {step === 4 && (
                  <motion.div
                    key="step4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="text-center mb-8">
                      <h1 className="text-3xl font-bold text-green-800 mb-2">Choose Your Theme</h1>
                      <p className="text-green-700">Select a design that matches your brand</p>
                    </div>

                    {error && (
                      <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                        {error}
                      </div>
                    )}

                    {loading && (
                      <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded-lg text-sm text-center">
                        Creating your account...
                      </div>
                    )}

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                      {TEMPLATES.map((template, index) => (
                        <motion.button
                          key={template.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleThemeSelect(template.id)}
                          disabled={loading}
                          className={`p-6 rounded-lg border-2 transition-all ${
                            formData.selected_theme === template.id
                              ? 'border-lime-400 bg-lime-50'
                              : 'border-green-200 hover:border-green-300 bg-white'
                          } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                          <div className="text-4xl mb-2">{template.icon}</div>
                          <h3 className="font-bold text-green-800 mb-1">{template.name}</h3>
                          <p className="text-xs text-green-600">{template.description}</p>
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-6 text-center">
                <p className="text-sm text-green-700">
                  Already have an account?{' '}
                  <Link href="/login" className="text-green-800 font-semibold hover:underline">
                    Sign in
                  </Link>
                </p>
              </div>
            </GlassBox>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
