'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import GlassBox from '@/components/common/GlassBox';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#FEFAF4' }}>
      <Header />
      
      <main className="flex-grow pt-28">
        {/* Hero Section - Split Layout */}
        <section style={{ backgroundColor: '#FEFAF4' }} className="py-2 px-0.5">
          <div className="max-w-[98%] mx-auto">
            <GlassBox 
              className="p-4 lg:p-6"
              style={{ 
                backgroundColor: 'rgb(254, 250, 244)',
                '--glass-bg-opacity': '1'
              } as React.CSSProperties}
            >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left Side - Content */}
              <div className="order-2 lg:order-1">
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-green-800 mb-6 leading-tight">
                  All-in-One Platform for Cafés & Restaurants
                </h1>
                <p className="text-xl md:text-2xl text-green-800 mb-4 leading-relaxed">
                  Everything your café needs — website, online ordering & staff management. One system.
                </p>
                <p className="text-lg text-green-700 mb-8">
                  Run your café or restaurant from one simple dashboard. Create a beautiful website, take online orders directly, manage staff rosters and track hours — all without paying massive commissions or juggling multiple tools.
                </p>
                
                <p className="text-lg font-semibold text-green-800 mb-8">
                  Start your free 7- or 14-day trial today.<br />
                  <span className="font-normal">No credit card required.</span>
                </p>
                
                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 mb-12">
                  <Link
                    href="/register"
                    className="bg-lime-400 text-green-800 px-8 py-4 rounded-lg font-bold text-lg hover:bg-lime-300 transition-colors flex items-center justify-center group"
                  >
                    Start Free Trial
                    <svg className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Link>
                  <Link
                    href="/register"
                    className="bg-white/80 backdrop-blur-sm border-2 border-green-800 text-green-800 px-8 py-4 rounded-lg font-bold text-lg hover:bg-white transition-colors flex items-center justify-center"
                  >
                    Book a Demo
                  </Link>
                </div>
              </div>
              
              {/* Right Side - Image */}
              <div className="order-1 lg:order-2">
                <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                  <div className="aspect-square bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center">
                    <div className="text-white text-center p-8">
                      <div className="text-6xl mb-4">☕</div>
                      <p className="text-xl font-semibold">Modern Cafe Management</p>
                      <p className="text-green-100 mt-2">Streamline operations, delight customers</p>
                    </div>
                    {/* Placeholder for actual image - replace with real cafe image */}
                  </div>
                </div>
              </div>
            </div>
            </GlassBox>
          </div>
        </section>

        {/* Built for Hospitality Section */}
        <section className="py-2 px-0.5" style={{ backgroundColor: '#FEFAF4' }}>
          <div className="max-w-[98%] mx-auto">
            <GlassBox 
              className="p-4 lg:p-6"
              style={{ 
                backgroundColor: 'rgb(254, 250, 244)',
                '--glass-bg-opacity': '1'
              } as React.CSSProperties}
            >
              <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-bold text-green-800 mb-4">
                  Built for Hospitality Businesses
                </h2>
                <p className="text-xl text-green-700 mb-8">
                  Designed specifically for:
                </p>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6 max-w-4xl mx-auto">
                {['Cafés', 'Restaurants', 'Takeaway shops', 'Pizzerias', 'Cloud kitchens'].map((business, index) => (
                  <div key={index} className="text-center">
                    <div className="text-4xl mb-2">🍽️</div>
                    <p className="text-lg font-semibold text-green-800">{business}</p>
                  </div>
                ))}
              </div>
              
              <p className="text-center text-green-700 mt-8">
                Whether you run a small café or a multi-location restaurant, our platform scales with your business.
              </p>
            </GlassBox>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-2 px-0.5" style={{ backgroundColor: '#FEFAF4' }}>
          <div className="max-w-[98%] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[
                {
                  icon: '🌐',
                  title: 'Café & Restaurant Websites',
                  description: 'Create a professional website in minutes.',
                  features: [
                    'Modern, mobile-friendly themes',
                    'Designed for cafés & restaurants',
                    'Custom domain support',
                    'Menu, photos & opening hours',
                    'Contact form & Google Maps',
                    'No coding required'
                  ],
                  footer: 'Your website looks great on every device and is ready to take orders from day one.',
                  bgColor: 'rgb(254, 250, 244)',
                  textColor: 'text-green-800',
                  textColorLight: 'text-green-700',
                  checkColor: 'text-lime-500'
                },
                {
                  icon: '🛒',
                  title: 'Online Ordering (No High Commissions)',
                  description: 'Take orders directly from your own website.',
                  features: [
                    'Pickup & delivery orders',
                    'Scheduled orders',
                    'Menu modifiers (extras, options, notes)',
                    'Secure online payments',
                    'Automatic order management',
                    'Full control over pricing'
                  ],
                  footer: 'Keep more of your profits by avoiding third-party marketplace fees.',
                  bgColor: 'rgb(7, 26, 23)',
                  textColor: 'text-white',
                  textColorLight: 'text-green-100',
                  checkColor: 'text-lime-400'
                },
                {
                  icon: '👥',
                  title: 'Staff Management',
                  description: 'Manage your team with ease.',
                  features: [
                    'Staff login & logout',
                    'Clock-in / clock-out',
                    'Timesheet tracking',
                    'Role-based access (owner, manager, staff)',
                    'Break tracking',
                    'Payroll-ready exports'
                  ],
                  footer: 'Everything you need to manage staff hours in one place.',
                  bgColor: 'rgb(254, 250, 244)',
                  textColor: 'text-green-800',
                  textColorLight: 'text-green-700',
                  checkColor: 'text-lime-500'
                },
                {
                  icon: '📅',
                  title: 'Rosters & Timetables',
                  description: 'Create staff rosters in minutes.',
                  features: [
                    'Weekly rosters',
                    'Drag-and-drop shifts',
                    'Staff availability tracking',
                    'Shift notifications',
                    'Overtime visibility'
                  ],
                  footer: 'Save time and reduce roster mistakes.',
                  bgColor: 'rgb(7, 26, 23)',
                  textColor: 'text-white',
                  textColorLight: 'text-green-100',
                  checkColor: 'text-lime-400'
                },
                {
                  icon: '📊',
                  title: 'Owner Dashboard & Reports',
                  description: 'Get clear insights into your business.',
                  features: [
                    'Daily and weekly sales overview',
                    'Online vs in-store orders',
                    'Staff hours summary',
                    'Peak trading times',
                    'Downloadable reports'
                  ],
                  footer: 'Make better decisions with real-time data.',
                  bgColor: 'rgb(254, 250, 244)',
                  textColor: 'text-green-800',
                  textColorLight: 'text-green-700',
                  checkColor: 'text-lime-500'
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <GlassBox
                    className="p-6 lg:p-8 h-full"
                    hoverScale={true}
                    style={{
                      backgroundColor: feature.bgColor,
                      '--glass-bg-opacity': '1'
                    } as React.CSSProperties}
                    motionProps={{
                      whileHover: { scale: 1.02, y: -5 },
                      transition: { duration: 0.2 }
                    }}
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: index * 0.1 + 0.2 }}
                      className="text-5xl mb-4"
                    >
                      {feature.icon}
                    </motion.div>
                    <h3 className={`text-2xl lg:text-3xl font-bold ${feature.textColor} mb-3`}>
                      {feature.title}
                    </h3>
                    <p className={`text-lg ${feature.textColorLight} mb-6`}>
                      {feature.description}
                    </p>
                    <div className="space-y-3 mb-6">
                      {feature.features.map((item, itemIndex) => (
                        <motion.div
                          key={itemIndex}
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.3, delay: index * 0.1 + itemIndex * 0.05 + 0.3 }}
                          className="flex items-start group"
                        >
                          <motion.span
                            className={`${feature.checkColor} mr-3 text-xl flex-shrink-0`}
                            whileHover={{ scale: 1.2, rotate: 360 }}
                            transition={{ duration: 0.3 }}
                          >
                            ✓
                          </motion.span>
                          <span className={`${feature.textColorLight} group-hover:translate-x-1 transition-transform`}>
                            {item}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                    <motion.p
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 + 0.6 }}
                      className={`${feature.textColorLight} italic border-t pt-4 mt-4`}
                      style={{ borderColor: feature.bgColor === 'rgb(7, 26, 23)' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }}
                    >
                      {feature.footer}
                    </motion.p>
                  </GlassBox>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-2 px-0.5" style={{ backgroundColor: '#FEFAF4' }}>
          <div className="max-w-[98%] mx-auto">
            <GlassBox 
              className="p-4 lg:p-6"
              style={{ 
                backgroundColor: 'rgb(254, 250, 244)',
                '--glass-bg-opacity': '1'
              } as React.CSSProperties}
            >
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-green-800 mb-4">
                  Simple Pricing
                </h2>
                <p className="text-lg text-green-700 mb-4">
                  Start with a free 7- or 14-day trial.
                </p>
                <p className="text-green-700">
                  Cancel anytime.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <GlassBox 
                variant="subtle" 
                className="p-6"
                style={{ 
                  backgroundColor: 'rgb(7, 26, 23)',
                  '--glass-bg-opacity': '1',
                  color: 'white'
                } as React.CSSProperties}
              >
                <h3 className="text-2xl font-bold text-white mb-2">Starter</h3>
                <ul className="space-y-3 mb-8 text-green-100">
                  <li className="flex items-center">
                    <span className="text-lime-400 mr-2">✓</span>
                    Café website
                  </li>
                  <li className="flex items-center">
                    <span className="text-lime-400 mr-2">✓</span>
                    Online menu
                  </li>
                  <li className="flex items-center">
                    <span className="text-lime-400 mr-2">✓</span>
                    Basic online ordering
                  </li>
                  <li className="flex items-center">
                    <span className="text-lime-400 mr-2">✓</span>
                    Single location
                  </li>
                </ul>
                <Link
                  href="/register"
                  className="block w-full text-center bg-white/60 backdrop-blur-sm text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-white/80 transition-colors"
                >
                  Get Started
                </Link>
              </GlassBox>
              
              <GlassBox 
                className="p-8 transform scale-105 border-2 border-lime-400 text-white"
                style={{ 
                  backgroundColor: 'rgb(254, 250, 244)',
                  '--glass-bg-opacity': '1',
                  '--glass-border-color': '251, 255, 0',
                  '--glass-border-opacity': '1',
                  color: 'rgb(7, 26, 23)'
                } as React.CSSProperties}
              >
                <div className="bg-lime-400 text-green-800 text-sm font-semibold px-3 py-1 rounded-full inline-block mb-4">
                  Most Popular
                </div>
                <h3 className="text-2xl font-bold text-green-800 mb-2">Pro</h3>
                <ul className="space-y-3 mb-8 text-green-700">
                  <li className="flex items-center">
                    <span className="text-lime-500 mr-2">✓</span>
                    Website & online ordering
                  </li>
                  <li className="flex items-center">
                    <span className="text-lime-500 mr-2">✓</span>
                    Staff management
                  </li>
                  <li className="flex items-center">
                    <span className="text-lime-500 mr-2">✓</span>
                    Rosters & timesheets
                  </li>
                  <li className="flex items-center">
                    <span className="text-lime-500 mr-2">✓</span>
                    Business reports
                  </li>
                </ul>
                <Link
                  href="/register"
                  className="block w-full text-center bg-lime-400 text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-lime-300 transition-colors"
                >
                  Get Started
                </Link>
              </GlassBox>
              
              <GlassBox 
                variant="subtle" 
                className="p-6"
                style={{ 
                  backgroundColor: 'rgb(7, 26, 23)',
                  '--glass-bg-opacity': '1',
                  color: 'white'
                } as React.CSSProperties}
              >
                <h3 className="text-2xl font-bold text-white mb-2">Enterprise</h3>
                <ul className="space-y-3 mb-8 text-green-100">
                  <li className="flex items-center">
                    <span className="text-lime-400 mr-2">✓</span>
                    Multiple locations
                  </li>
                  <li className="flex items-center">
                    <span className="text-lime-400 mr-2">✓</span>
                    Advanced permissions
                  </li>
                  <li className="flex items-center">
                    <span className="text-lime-400 mr-2">✓</span>
                    Priority support
                  </li>
                </ul>
                <Link
                  href="/contact"
                  className="block w-full text-center bg-lime-400 text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-lime-300 transition-colors"
                >
                  Contact Sales
                </Link>
              </GlassBox>
              </div>
            </GlassBox>
          </div>
        </section>

        {/* Why Choose Us Section */}
        <section className="py-2 px-0.5" style={{ backgroundColor: '#FEFAF4' }}>
          <div className="max-w-[98%] mx-auto">
            <GlassBox 
              className="p-4 lg:p-6"
              style={{ 
                backgroundColor: 'rgb(7, 26, 23)',
                '--glass-bg-opacity': '1',
                color: 'white'
              } as React.CSSProperties}
            >
              <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-8">Why Choose Us</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[
                  'One platform instead of multiple tools',
                  'Built specifically for cafés & restaurants',
                  'No high commission fees',
                  'Easy setup & simple pricing',
                  'Works on any device',
                  'Local support'
                ].map((reason, index) => (
                  <div key={index} className="text-center">
                    <div className="text-4xl mb-4">✨</div>
                    <p className="text-lg text-green-100">{reason}</p>
                  </div>
                ))}
              </div>
            </GlassBox>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-2 px-0.5" style={{ backgroundColor: '#FEFAF4' }}>
          <div className="max-w-[98%] mx-auto">
            <GlassBox 
              className="p-4 lg:p-6"
              style={{ 
                backgroundColor: 'rgb(254, 250, 244)',
                '--glass-bg-opacity': '1'
              } as React.CSSProperties}
            >
              <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-bold text-green-800 mb-8">How It Works</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                <div className="text-center">
                  <div className="w-16 h-16 bg-lime-400 rounded-full flex items-center justify-center text-3xl font-bold text-green-800 mx-auto mb-4">1</div>
                  <h3 className="text-xl font-bold text-green-800 mb-2">Sign up and start your free trial</h3>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-lime-400 rounded-full flex items-center justify-center text-3xl font-bold text-green-800 mx-auto mb-4">2</div>
                  <h3 className="text-xl font-bold text-green-800 mb-2">Choose a theme and add your menu</h3>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-lime-400 rounded-full flex items-center justify-center text-3xl font-bold text-green-800 mx-auto mb-4">3</div>
                  <h3 className="text-xl font-bold text-green-800 mb-2">Start taking orders and managing staff</h3>
                </div>
              </div>
            </GlassBox>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-2 px-0.5" style={{ backgroundColor: '#FEFAF4' }}>
          <div className="max-w-[98%] mx-auto">
            <GlassBox 
              className="p-4 lg:p-6"
              style={{ 
                backgroundColor: 'rgb(7, 26, 23)',
                '--glass-bg-opacity': '1',
                color: 'white'
              } as React.CSSProperties}
            >
              <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-8">Frequently Asked Questions</h2>
              </div>
              <div className="max-w-3xl mx-auto space-y-6">
                {[
                  {
                    q: 'Do I need technical skills?',
                    a: 'No. Everything is designed to be simple and easy to use.'
                  },
                  {
                    q: 'Can I use my own domain?',
                    a: 'Yes, you can connect your own domain.'
                  },
                  {
                    q: 'Is there a contract?',
                    a: 'No. Cancel anytime.'
                  },
                  {
                    q: 'Do you charge commission on orders?',
                    a: 'No high marketplace commissions. You keep control of your profits.'
                  },
                  {
                    q: 'Can staff clock in from their phones?',
                    a: 'Yes, staff can log in and track hours from their own devices.'
                  }
                ].map((faq, index) => (
                  <div key={index} className="border-b border-green-700/30 pb-6">
                    <h3 className="text-xl font-bold text-white mb-2">{faq.q}</h3>
                    <p className="text-green-100">{faq.a}</p>
                  </div>
                ))}
              </div>
            </GlassBox>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-2 px-0.5" style={{ backgroundColor: '#FEFAF4' }}>
          <div className="max-w-[98%] mx-auto">
            <GlassBox 
              className="p-4 lg:p-6 text-center"
              style={{ 
                backgroundColor: 'rgb(7, 26, 23)',
                '--glass-bg-opacity': '1',
                color: 'white'
              } as React.CSSProperties}
            >
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                Get Started Today
              </h2>
              <p className="text-xl mb-8 text-green-100">
                Build your website, take online orders and manage staff — all in one place.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/register"
                  className="bg-lime-400 text-green-800 px-8 py-4 rounded-lg font-bold text-lg hover:bg-lime-300 transition-colors inline-block text-center"
                >
                  Start Free Trial
                </Link>
                <Link
                  href="/register"
                  className="bg-white/20 backdrop-blur-sm border-2 border-white text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-white/30 transition-colors inline-block text-center"
                >
                  Book a Demo
                </Link>
              </div>
            </GlassBox>
          </div>
        </section>
      </main>
      
      <Footer />
      
      {/* Chat Widget */}
      <div className="fixed bottom-6 right-6 z-50">
        <GlassBox className="p-0">
          <button className="text-green-800 px-4 py-3 flex items-center space-x-2 w-full">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
            <span className="font-medium">Chat with us</span>
          </button>
        </GlassBox>
      </div>
    </div>
  );
}
