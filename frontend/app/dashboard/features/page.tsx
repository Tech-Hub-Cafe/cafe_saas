'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import GlassBox from '@/components/common/GlassBox';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface Feature {
  feature_name: string;
  is_enabled: boolean;
  enabled_at?: string;
}

export default function FeaturesPage() {
  const router = useRouter();
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchFeatures(token);
  }, [router]);

  const fetchFeatures = async (token: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/features`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setFeatures(data);
      }
    } catch (error) {
      console.error('Error fetching features:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
    <>
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-800">Loading features...</p>
        </div>
      </div>
    );
  }

  return (
    <>
    <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-green-800 mb-2">Available Features</h1>
              <p className="text-green-700">Features enabled for your subscription plan</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <GlassBox
                  key={index}
                  variant="subtle"
                  className="p-6"
                  style={{
                    backgroundColor: feature.is_enabled ? 'rgb(254, 250, 244)' : 'rgb(240, 240, 240)',
                    '--glass-bg-opacity': '1',
                    opacity: feature.is_enabled ? 1 : 0.6,
                  } as React.CSSProperties}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold text-green-800 capitalize">
                      {feature.feature_name.replace(/_/g, ' ')}
                    </h3>
                    {feature.is_enabled ? (
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded text-sm font-semibold">
                        Enabled
                      </span>
                    ) : (
                      <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded text-sm font-semibold">
                        Disabled
                      </span>
                    )}
                  </div>
                  {feature.enabled_at && (
                    <p className="text-sm text-green-600">
                      Enabled: {new Date(feature.enabled_at).toLocaleDateString()}
                    </p>
                  )}
                </GlassBox>
              ))}

              {features.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <p className="text-green-700">No features configured</p>
                </div>
              )}
            </div>
          </>
  );
}

