'use client';

import { useState } from 'react';
import Link from 'next/link';
import GlassBox from '@/components/common/GlassBox';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // TODO: Implement forgot password API call
      // For now, just show success message
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSuccess('If an account exists with this email, you will receive password reset instructions.');
      setEmail('');
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#FEFAF4' }}>
      <Header />
      
      <main className="flex-grow pt-28 pb-2 px-0.5">
        <div className="max-w-[98%] mx-auto">
          <div className="max-w-md mx-auto">
            <GlassBox className="p-6 lg:p-8">
              <div className="text-center mb-6">
                <h1 className="text-3xl font-bold text-green-800 mb-2">Forgot Password</h1>
                <p className="text-green-700">Enter your email to reset your password</p>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-green-800 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="your@email.com"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-lime-400 text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-lime-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>

              <div className="mt-6 text-center">
                <Link href="/login" className="text-sm text-green-800 font-semibold hover:underline">
                  Back to Sign In
                </Link>
              </div>
            </GlassBox>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

