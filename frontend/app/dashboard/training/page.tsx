'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import GlassBox from '@/components/common/GlassBox';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface TrainingModule {
  id: string;
  title: string;
  description?: string;
  category: string;
  content_type: 'text' | 'image' | 'video' | 'mixed';
  content: any;
  is_active: boolean;
  created_by: string;
  created_at: string;
}

interface Completion {
  id: string;
  user_id: string;
  module_id: string;
  completed_at: string;
  acknowledgment_data?: any;
}

interface Progress {
  total_modules: number;
  completed_modules: number;
  completion_rate: number;
  modules: Array<{
    module_id: string;
    module_title: string;
    completed: boolean;
    completed_at?: string;
  }>;
}

export default function TrainingPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'modules' | 'progress' | 'create'>('modules');
  const [modules, setModules] = useState<TrainingModule[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedModule, setSelectedModule] = useState<TrainingModule | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [moduleData, setModuleData] = useState({
    title: '',
    description: '',
    category: '',
    content_type: 'text' as 'text' | 'image' | 'video' | 'mixed',
    content: '',
    is_active: true,
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    loadData(token);
  }, [router, selectedCategory]);

  const loadData = async (token: string) => {
    setLoading(true);
    try {
      // Load modules
      const modulesRes = await fetch(
        `${API_URL}/training/modules${selectedCategory ? `?category=${selectedCategory}` : ''}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (modulesRes.ok) {
        const data = await modulesRes.json();
        setModules(data);
      }

      // Load categories
      const categoriesRes = await fetch(`${API_URL}/training/modules/categories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (categoriesRes.ok) {
        const data = await categoriesRes.json();
        setCategories(data);
      }

      // Load progress
      const progressRes = await fetch(`${API_URL}/training/progress`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (progressRes.ok) {
        const data = await progressRes.json();
        setProgress(data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/training/modules`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...moduleData,
          content: moduleData.content_type === 'text' ? { text: moduleData.content } : moduleData.content,
        }),
      });
      if (res.ok) {
        loadData(token);
        setShowModuleForm(false);
        setModuleData({ title: '', description: '', category: '', content_type: 'text', content: '', is_active: true });
      }
    } catch (error) {
      console.error('Error creating module:', error);
    }
  };

  const handleCompleteModule = async (moduleId: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/training/modules/${moduleId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ acknowledged: true }),
      });
      if (res.ok) {
        loadData(token);
        alert('Module completed!');
      }
    } catch (error) {
      console.error('Error completing module:', error);
    }
  };

  if (loading) {
    return (
    <>
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-800">Loading training data...</p>
        </div>
      </div>
    );
  }

  return (
    <>
    <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-green-800 mb-2">Training & Development</h1>
              <p className="text-green-700">Manage training modules and track progress</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-green-200">
              {(['modules', 'progress', 'create'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-2 font-semibold transition-colors ${
                    activeTab === tab
                      ? 'text-green-800 border-b-2 border-green-800'
                      : 'text-green-600 hover:text-green-800'
                  }`}
                >
                  {tab === 'modules' ? 'Modules' : tab === 'progress' ? 'My Progress' : 'Create Module'}
                </button>
              ))}
            </div>

            {/* Modules Tab */}
            {activeTab === 'modules' && (
              <div className="space-y-6">
                <div className="flex gap-4 items-center">
                  <label className="text-green-800 font-medium">Filter by category:</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-4 py-2 border border-green-200 rounded-lg"
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {modules.map((module) => (
                    <GlassBox
                      key={module.id}
                      variant="subtle"
                      className="p-6 cursor-pointer hover:shadow-lg transition-shadow"
                      style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                      onClick={() => setSelectedModule(module)}
                    >
                      <div className="mb-2">
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          {module.category}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-green-800 mb-2">{module.title}</h3>
                      {module.description && (
                        <p className="text-green-700 text-sm mb-4 line-clamp-2">{module.description}</p>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-green-600 capitalize">{module.content_type}</span>
                        {progress?.modules.find((m) => m.module_id === module.id)?.completed ? (
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Completed</span>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCompleteModule(module.id);
                            }}
                            className="text-xs bg-lime-400 text-green-800 px-3 py-1 rounded font-semibold hover:bg-lime-300"
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </GlassBox>
                  ))}
                </div>

                {modules.length === 0 && (
                  <p className="text-center text-green-700 py-8">No training modules available</p>
                )}
              </div>
            )}

            {/* Progress Tab */}
            {activeTab === 'progress' && progress && (
              <div className="space-y-6">
                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                >
                  <h2 className="text-2xl font-bold text-white mb-4">Overall Progress</h2>
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-green-100">Completion Rate</span>
                      <span className="text-white font-bold">{progress.completion_rate.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-4">
                      <div
                        className="bg-lime-400 h-4 rounded-full transition-all"
                        style={{ width: `${progress.completion_rate}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-3xl font-bold text-white">{progress.completed_modules}</p>
                      <p className="text-sm text-green-100">Completed</p>
                    </div>
                    <div>
                      <p className="text-3xl font-bold text-white">{progress.total_modules}</p>
                      <p className="text-sm text-green-100">Total Modules</p>
                    </div>
                  </div>
                </GlassBox>

                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <h2 className="text-2xl font-bold text-green-800 mb-4">Module Status</h2>
                  <div className="space-y-3">
                    {progress.modules.map((module) => (
                      <div key={module.module_id} className="p-4 border border-green-200 rounded-lg">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-bold text-green-800">{module.module_title}</p>
                            {module.completed && module.completed_at && (
                              <p className="text-sm text-green-600">
                                Completed: {new Date(module.completed_at).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                          {module.completed ? (
                            <span className="bg-green-100 text-green-800 px-3 py-1 rounded text-sm font-semibold">
                              ✓ Completed
                            </span>
                          ) : (
                            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded text-sm font-semibold">
                              Pending
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassBox>
              </div>
            )}

            {/* Create Module Tab */}
            {activeTab === 'create' && (
              <GlassBox
                variant="subtle"
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <h2 className="text-2xl font-bold text-green-800 mb-4">Create Training Module</h2>
                <form onSubmit={handleCreateModule} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">Title *</label>
                    <input
                      type="text"
                      required
                      value={moduleData.title}
                      onChange={(e) => setModuleData({ ...moduleData, title: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">Description</label>
                    <textarea
                      value={moduleData.description}
                      onChange={(e) => setModuleData({ ...moduleData, description: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg"
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-green-800 mb-1">Category *</label>
                      <input
                        type="text"
                        required
                        value={moduleData.category}
                        onChange={(e) => setModuleData({ ...moduleData, category: e.target.value })}
                        className="w-full px-4 py-2 border border-green-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-green-800 mb-1">Content Type *</label>
                      <select
                        value={moduleData.content_type}
                        onChange={(e) =>
                          setModuleData({ ...moduleData, content_type: e.target.value as any })
                        }
                        className="w-full px-4 py-2 border border-green-200 rounded-lg"
                      >
                        <option value="text">Text</option>
                        <option value="image">Image</option>
                        <option value="video">Video</option>
                        <option value="mixed">Mixed</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">Content *</label>
                    <textarea
                      required
                      value={moduleData.content}
                      onChange={(e) => setModuleData({ ...moduleData, content: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg"
                      rows={6}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-lime-400 text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-lime-300"
                  >
                    Create Module
                  </button>
                </form>
              </GlassBox>
            )}
          </GlassBox>
        </div>
      </main>

      {/* Module Detail Modal */}
      {selectedModule && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="w-full max-w-2xl">
            <GlassBox className="p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-green-800">{selectedModule.title}</h2>
                  <p className="text-sm text-green-600">{selectedModule.category}</p>
                </div>
                <button
                  onClick={() => setSelectedModule(null)}
                  className="text-green-800 hover:text-green-600"
                >
                  ✕
                </button>
              </div>
              {selectedModule.description && (
                <p className="text-green-700 mb-4">{selectedModule.description}</p>
              )}
              <div className="prose max-w-none">
                {selectedModule.content_type === 'text' && selectedModule.content?.text && (
                  <div className="text-green-800 whitespace-pre-wrap">{selectedModule.content.text}</div>
                )}
              </div>
              {!progress?.modules.find((m) => m.module_id === selectedModule.id)?.completed && (
                <button
                  onClick={() => {
                    handleCompleteModule(selectedModule.id);
                    setSelectedModule(null);
                  }}
                  className="mt-4 w-full bg-lime-400 text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-lime-300"
                >
                  Mark as Complete
                </button>
              )}
            </GlassBox>
          </motion.div>
        </div>
      )}
    </div>
  );
}

