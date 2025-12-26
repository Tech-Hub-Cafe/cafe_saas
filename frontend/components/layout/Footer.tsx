'use client';

import Link from 'next/link';
import GlassBox from '@/components/common/GlassBox';

export default function Footer() {
  return (
    <footer className="py-2 px-0.5" style={{ backgroundColor: '#FEFAF4' }}>
      <div className="max-w-[98%] mx-auto">
        <GlassBox 
          className="p-4 lg:p-6"
          style={{ 
            backgroundColor: 'rgb(7, 26, 23)',
            '--glass-bg-opacity': '1',
            color: 'white'
          } as React.CSSProperties}
        >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white text-lg font-bold mb-4">U&Us</h3>
            <p className="text-sm">
              Complete cafe management platform for modern businesses.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#features" className="hover:text-white">
                  Features
                </Link>
              </li>
              <li>
                <Link href="#pricing" className="hover:text-white">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-white">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white">
                  Blog
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/help" className="hover:text-white">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/docs" className="hover:text-white">
                  Documentation
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
          <div className="border-t border-green-300/30 mt-8 pt-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} U&Us. All rights reserved.</p>
          </div>
        </GlassBox>
      </div>
    </footer>
  );
}

