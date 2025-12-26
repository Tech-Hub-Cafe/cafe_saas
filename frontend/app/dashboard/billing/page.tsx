'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import GlassBox from '@/components/common/GlassBox';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface SubscriptionPlan {
  id: string;
  name: string;
  description?: string;
  price_monthly: number;
  price_yearly: number;
  features: string[];
  max_staff?: number;
  max_orders_monthly?: number;
}

interface Subscription {
  id: string;
  plan_id: string;
  billing_cycle: 'monthly' | 'yearly';
  status: 'active' | 'canceled' | 'past_due';
  current_period_start: string;
  current_period_end: string;
  stripe_subscription_id?: string;
}

interface Invoice {
  id: string;
  invoice_number: string;
  amount: number;
  status: 'paid' | 'unpaid' | 'overdue';
  due_date: string;
  paid_at?: string;
  stripe_invoice_id?: string;
}

export default function BillingPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'plans' | 'subscription' | 'invoices'>('subscription');
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    loadData(token);
  }, [router]);

  const loadData = async (token: string) => {
    setLoading(true);
    try {
      // Load plans
      const plansRes = await fetch(`${API_URL}/billing/plans`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (plansRes.ok) {
        const data = await plansRes.json();
        setPlans(data);
      }

      // Load subscription
      const subRes = await fetch(`${API_URL}/billing/subscription`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (subRes.ok) {
        const data = await subRes.json();
        setSubscription(data);
      }

      // Load invoices
      const invoicesRes = await fetch(`${API_URL}/billing/invoices`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (invoicesRes.ok) {
        const data = await invoicesRes.json();
        setInvoices(data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCheckout = async (planId: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/billing/checkout-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          plan_id: planId,
          billing_cycle: billingCycle,
          success_url: `${window.location.origin}/dashboard/billing?success=true`,
          cancel_url: `${window.location.origin}/dashboard/billing?canceled=true`,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        // Redirect to Stripe checkout
        if (data.session_id) {
          window.location.href = `https://checkout.stripe.com/pay/${data.session_id}`;
        }
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/billing/subscription/cancel`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        loadData(token);
        alert('Subscription canceled successfully');
      }
    } catch (error) {
      console.error('Error canceling subscription:', error);
    }
  };

  if (loading) {
    return (
    <>
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-800">Loading billing information...</p>
        </div>
      </div>
    );
  }

  return (
    <>
    <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-green-800 mb-2">Billing & Subscription</h1>
              <p className="text-green-700">Manage your subscription and invoices</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-green-200">
              {(['subscription', 'plans', 'invoices'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-2 font-semibold transition-colors ${
                    activeTab === tab
                      ? 'text-green-800 border-b-2 border-green-800'
                      : 'text-green-600 hover:text-green-800'
                  }`}
                >
                  {tab === 'subscription' ? 'Current Subscription' : tab === 'plans' ? 'Plans' : 'Invoices'}
                </button>
              ))}
            </div>

            {/* Current Subscription Tab */}
            {activeTab === 'subscription' && (
              <div className="space-y-6">
                {subscription ? (
                  <>
                    <GlassBox
                      variant="subtle"
                      className="p-6"
                      style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h2 className="text-2xl font-bold text-white mb-2">Active Subscription</h2>
                          <p className="text-green-100">
                            {subscription.billing_cycle === 'monthly' ? 'Monthly' : 'Yearly'} billing
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded text-sm font-semibold ${
                            subscription.status === 'active'
                              ? 'bg-green-500 text-white'
                              : subscription.status === 'canceled'
                              ? 'bg-gray-500 text-white'
                              : 'bg-yellow-500 text-white'
                          }`}
                        >
                          {subscription.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <div>
                          <p className="text-sm text-green-100">Current Period Start</p>
                          <p className="text-white font-semibold">
                            {new Date(subscription.current_period_start).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-green-100">Current Period End</p>
                          <p className="text-white font-semibold">
                            {new Date(subscription.current_period_end).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      {subscription.status === 'active' && (
                        <button
                          onClick={handleCancelSubscription}
                          className="mt-4 w-full bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600"
                        >
                          Cancel Subscription
                        </button>
                      )}
                    </GlassBox>
                  </>
                ) : (
                  <GlassBox
                    variant="subtle"
                    className="p-6 text-center"
                    style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                  >
                    <p className="text-green-800 mb-4">No active subscription</p>
                    <button
                      onClick={() => setActiveTab('plans')}
                      className="bg-lime-400 text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-lime-300"
                    >
                      View Plans
                    </button>
                  </GlassBox>
                )}
              </div>
            )}

            {/* Plans Tab */}
            {activeTab === 'plans' && (
              <div className="space-y-6">
                <div className="flex justify-center gap-4 mb-6">
                  <button
                    onClick={() => setBillingCycle('monthly')}
                    className={`px-6 py-2 rounded-lg font-semibold ${
                      billingCycle === 'monthly'
                        ? 'bg-lime-400 text-green-800'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setBillingCycle('yearly')}
                    className={`px-6 py-2 rounded-lg font-semibold ${
                      billingCycle === 'yearly'
                        ? 'bg-lime-400 text-green-800'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    Yearly (Save 20%)
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {plans.map((plan) => (
                    <GlassBox
                      key={plan.id}
                      variant="subtle"
                      className="p-6"
                      style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                    >
                      <h3 className="text-2xl font-bold text-green-800 mb-2">{plan.name}</h3>
                      {plan.description && (
                        <p className="text-green-700 text-sm mb-4">{plan.description}</p>
                      )}
                      <div className="mb-4">
                        <span className="text-4xl font-bold text-green-800">
                          ${billingCycle === 'monthly' ? plan.price_monthly : plan.price_yearly}
                        </span>
                        <span className="text-green-700">/{billingCycle === 'monthly' ? 'month' : 'year'}</span>
                      </div>
                      {plan.features && plan.features.length > 0 && (
                        <ul className="space-y-2 mb-6">
                          {plan.features.map((feature, idx) => (
                            <li key={idx} className="text-green-700 text-sm flex items-center">
                              <span className="text-lime-400 mr-2">✓</span>
                              {feature}
                            </li>
                          ))}
                        </ul>
                      )}
                      <button
                        onClick={() => handleCreateCheckout(plan.id)}
                        className="w-full bg-lime-400 text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-lime-300"
                      >
                        Subscribe
                      </button>
                    </GlassBox>
                  ))}
                </div>
              </div>
            )}

            {/* Invoices Tab */}
            {activeTab === 'invoices' && (
              <div className="space-y-6">
                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <h2 className="text-2xl font-bold text-green-800 mb-4">Invoice History</h2>
                  {invoices.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-green-200">
                            <th className="text-left p-2 text-green-800">Invoice #</th>
                            <th className="text-left p-2 text-green-800">Amount</th>
                            <th className="text-left p-2 text-green-800">Due Date</th>
                            <th className="text-left p-2 text-green-800">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {invoices.map((invoice) => (
                            <tr key={invoice.id} className="border-b border-green-100">
                              <td className="p-2 text-green-700">{invoice.invoice_number}</td>
                              <td className="p-2 text-green-700">${invoice.amount.toFixed(2)}</td>
                              <td className="p-2 text-green-700">
                                {new Date(invoice.due_date).toLocaleDateString()}
                              </td>
                              <td className="p-2">
                                <span
                                  className={`px-2 py-1 rounded text-xs ${
                                    invoice.status === 'paid'
                                      ? 'bg-green-100 text-green-800'
                                      : invoice.status === 'overdue'
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-yellow-100 text-yellow-800'
                                  }`}
                                >
                                  {invoice.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-green-700">No invoices found</p>
                  )}
                </GlassBox>
              </div>
            )}
          </>
  );
}

