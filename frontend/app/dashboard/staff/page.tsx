'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import GlassBox from '@/components/common/GlassBox';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface StaffMember {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
}

interface Attendance {
  id: string;
  user_id: string;
  clock_in_time: string;
  clock_out_time?: string;
  break_start_time?: string;
  break_end_time?: string;
  total_hours?: number;
  notes?: string;
}

interface Roster {
  id: string;
  user_id: string;
  shift_date: string;
  start_time: string;
  end_time: string;
  break_duration?: number;
  notes?: string;
}

interface TimeOffRequest {
  id: string;
  user_id: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
}

export default function StaffPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'rosters' | 'timeoff'>('overview');
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [currentAttendance, setCurrentAttendance] = useState<Attendance | null>(null);
  const [rosters, setRosters] = useState<Roster[]>([]);
  const [timeOffRequests, setTimeOffRequests] = useState<TimeOffRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showRosterForm, setShowRosterForm] = useState(false);
  const [showTimeOffForm, setShowTimeOffForm] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    role: 'staff',
  });
  const [rosterData, setRosterData] = useState({
    user_id: '',
    shift_date: '',
    start_time: '',
    end_time: '',
    break_duration: 0,
    notes: '',
  });
  const [timeOffData, setTimeOffData] = useState({
    start_date: '',
    end_date: '',
    reason: '',
  });
  const [dateRange, setDateRange] = useState({
    start_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    loadData(token);
  }, [router, dateRange]);

  const loadData = async (token: string) => {
    setLoading(true);
    try {
      // Fetch current user attendance
      const currentAttRes = await fetch(`${API_URL}/staff/attendance/current`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (currentAttRes.ok) {
        const data = await currentAttRes.json();
        setCurrentAttendance(data);
      }

      // Fetch attendance history
      const attRes = await fetch(
        `${API_URL}/staff/attendance?start_date=${dateRange.start_date}&end_date=${dateRange.end_date}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (attRes.ok) {
        const data = await attRes.json();
        setAttendance(data);
      }

      // Fetch rosters
      const rosterRes = await fetch(
        `${API_URL}/staff/rosters?start_date=${dateRange.start_date}&end_date=${dateRange.end_date}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (rosterRes.ok) {
        const data = await rosterRes.json();
        setRosters(data);
      }

      // Fetch time off requests
      const timeOffRes = await fetch(`${API_URL}/staff/time-off`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (timeOffRes.ok) {
        const data = await timeOffRes.json();
        setTimeOffRequests(data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClockIn = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/staff/clock-in`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ notes: '' }),
      });
      if (res.ok) {
        loadData(token);
      }
    } catch (error) {
      console.error('Error clocking in:', error);
    }
  };

  const handleClockOut = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/staff/clock-out`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ notes: '' }),
      });
      if (res.ok) {
        loadData(token);
      }
    } catch (error) {
      console.error('Error clocking out:', error);
    }
  };

  const handleStartBreak = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/staff/break/start`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        loadData(token);
      }
    } catch (error) {
      console.error('Error starting break:', error);
    }
  };

  const handleEndBreak = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/staff/break/end`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        loadData(token);
      }
    } catch (error) {
      console.error('Error ending break:', error);
    }
  };

  const handleCreateRoster = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/staff/rosters`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(rosterData),
      });
      if (res.ok) {
        loadData(token);
        setShowRosterForm(false);
        setRosterData({ user_id: '', shift_date: '', start_time: '', end_time: '', break_duration: 0, notes: '' });
      }
    } catch (error) {
      console.error('Error creating roster:', error);
    }
  };

  const handleCreateTimeOff = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/staff/time-off`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(timeOffData),
      });
      if (res.ok) {
        loadData(token);
        setShowTimeOffForm(false);
        setTimeOffData({ start_date: '', end_date: '', reason: '' });
      }
    } catch (error) {
      console.error('Error creating time off request:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FEFAF4' }}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-800">Loading staff data...</p>
        </div>
      </div>
    );
  }

  return (
    <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-green-800 mb-2">Staff Management</h1>
              <p className="text-green-700">Manage your team, attendance, and schedules</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-green-200">
              {(['overview', 'attendance', 'rosters', 'timeoff'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-2 font-semibold transition-colors ${
                    activeTab === tab
                      ? 'text-green-800 border-b-2 border-green-800'
                      : 'text-green-600 hover:text-green-800'
                  }`}
                >
                  {tab === 'overview' ? 'Overview' : tab === 'attendance' ? 'Attendance' : tab === 'rosters' ? 'Rosters' : 'Time Off'}
                </button>
              ))}
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Clock In/Out */}
                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                >
                  <h2 className="text-2xl font-bold text-white mb-4">Time Clock</h2>
                  {currentAttendance ? (
                    <div className="space-y-4">
                      <div className="bg-white/10 p-4 rounded-lg">
                        <p className="text-sm text-green-100">Clocked in: {new Date(currentAttendance.clock_in_time).toLocaleString()}</p>
                        {currentAttendance.break_start_time && !currentAttendance.break_end_time && (
                          <p className="text-sm text-green-100 mt-2">On break since: {new Date(currentAttendance.break_start_time).toLocaleString()}</p>
                        )}
                      </div>
                      <div className="flex gap-4">
                        {!currentAttendance.break_start_time ? (
                          <button
                            onClick={handleStartBreak}
                            className="flex-1 bg-lime-400 text-green-800 px-4 py-2 rounded-lg font-semibold hover:bg-lime-300"
                          >
                            Start Break
                          </button>
                        ) : (
                          <button
                            onClick={handleEndBreak}
                            className="flex-1 bg-lime-400 text-green-800 px-4 py-2 rounded-lg font-semibold hover:bg-lime-300"
                          >
                            End Break
                          </button>
                        )}
                        <button
                          onClick={handleClockOut}
                          className="flex-1 bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600"
                        >
                          Clock Out
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={handleClockIn}
                      className="w-full bg-lime-400 text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-lime-300"
                    >
                      Clock In
                    </button>
                  )}
                </GlassBox>

                {/* Recent Attendance */}
                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <h2 className="text-2xl font-bold text-green-800 mb-4">Recent Attendance</h2>
                  {attendance.length > 0 ? (
                    <div className="space-y-2">
                      {attendance.slice(0, 5).map((att) => (
                        <div key={att.id} className="p-3 border border-green-200 rounded-lg">
                          <div className="flex justify-between">
                            <span className="text-green-800 font-medium">
                              {new Date(att.clock_in_time).toLocaleDateString()}
                            </span>
                            <span className="text-green-600">
                              {att.total_hours ? `${att.total_hours.toFixed(2)}h` : 'In progress'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-green-700">No attendance records</p>
                  )}
                </GlassBox>
              </div>
            )}

            {/* Attendance Tab */}
            {activeTab === 'attendance' && (
              <div className="space-y-6">
                <div className="flex gap-4 mb-4">
                  <input
                    type="date"
                    value={dateRange.start_date}
                    onChange={(e) => setDateRange({ ...dateRange, start_date: e.target.value })}
                    className="px-4 py-2 border border-green-200 rounded-lg"
                  />
                  <input
                    type="date"
                    value={dateRange.end_date}
                    onChange={(e) => setDateRange({ ...dateRange, end_date: e.target.value })}
                    className="px-4 py-2 border border-green-200 rounded-lg"
                  />
                </div>

                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <h2 className="text-2xl font-bold text-green-800 mb-4">Attendance History</h2>
                  {attendance.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-green-200">
                            <th className="text-left p-2 text-green-800">Date</th>
                            <th className="text-left p-2 text-green-800">Clock In</th>
                            <th className="text-left p-2 text-green-800">Clock Out</th>
                            <th className="text-left p-2 text-green-800">Hours</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attendance.map((att) => (
                            <tr key={att.id} className="border-b border-green-100">
                              <td className="p-2 text-green-700">{new Date(att.clock_in_time).toLocaleDateString()}</td>
                              <td className="p-2 text-green-700">{new Date(att.clock_in_time).toLocaleTimeString()}</td>
                              <td className="p-2 text-green-700">
                                {att.clock_out_time ? new Date(att.clock_out_time).toLocaleTimeString() : '-'}
                              </td>
                              <td className="p-2 text-green-700">{att.total_hours ? `${att.total_hours.toFixed(2)}h` : '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-green-700">No attendance records for this period</p>
                  )}
                </GlassBox>
              </div>
            )}

            {/* Rosters Tab */}
            {activeTab === 'rosters' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex gap-4">
                    <input
                      type="date"
                      value={dateRange.start_date}
                      onChange={(e) => setDateRange({ ...dateRange, start_date: e.target.value })}
                      className="px-4 py-2 border border-green-200 rounded-lg"
                    />
                    <input
                      type="date"
                      value={dateRange.end_date}
                      onChange={(e) => setDateRange({ ...dateRange, end_date: e.target.value })}
                      className="px-4 py-2 border border-green-200 rounded-lg"
                    />
                  </div>
                  <button
                    onClick={() => setShowRosterForm(true)}
                    className="bg-lime-400 text-green-800 px-6 py-2 rounded-lg font-semibold hover:bg-lime-300"
                  >
                    + Create Roster
                  </button>
                </div>

                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <h2 className="text-2xl font-bold text-green-800 mb-4">Scheduled Shifts</h2>
                  {rosters.length > 0 ? (
                    <div className="space-y-3">
                      {rosters.map((roster) => (
                        <div key={roster.id} className="p-4 border border-green-200 rounded-lg">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-bold text-green-800">{new Date(roster.shift_date).toLocaleDateString()}</p>
                              <p className="text-sm text-green-700">
                                {roster.start_time} - {roster.end_time}
                              </p>
                            </div>
                            {roster.notes && (
                              <p className="text-sm text-green-600">{roster.notes}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-green-700">No rosters scheduled</p>
                  )}
                </GlassBox>
              </div>
            )}

            {/* Time Off Tab */}
            {activeTab === 'timeoff' && (
              <div className="space-y-6">
                <div className="flex justify-end">
                  <button
                    onClick={() => setShowTimeOffForm(true)}
                    className="bg-lime-400 text-green-800 px-6 py-2 rounded-lg font-semibold hover:bg-lime-300"
                  >
                    + Request Time Off
                  </button>
                </div>

                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <h2 className="text-2xl font-bold text-green-800 mb-4">Time Off Requests</h2>
                  {timeOffRequests.length > 0 ? (
                    <div className="space-y-3">
                      {timeOffRequests.map((req) => (
                        <div key={req.id} className="p-4 border border-green-200 rounded-lg">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-bold text-green-800">
                                {new Date(req.start_date).toLocaleDateString()} - {new Date(req.end_date).toLocaleDateString()}
                              </p>
                              <p className="text-sm text-green-700">{req.reason}</p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded text-sm font-semibold ${
                                req.status === 'approved'
                                  ? 'bg-green-100 text-green-800'
                                  : req.status === 'rejected'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {req.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-green-700">No time off requests</p>
                  )}
                </GlassBox>
              </div>
            )}

      {/* Roster Form Modal */}
      {showRosterForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="w-full max-w-md">
            <GlassBox className="p-6">
              <h2 className="text-2xl font-bold text-green-800 mb-4">Create Roster</h2>
              <form onSubmit={handleCreateRoster} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-green-800 mb-1">User ID *</label>
                  <input
                    type="text"
                    required
                    value={rosterData.user_id}
                    onChange={(e) => setRosterData({ ...rosterData, user_id: e.target.value })}
                    className="w-full px-4 py-2 border border-green-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-green-800 mb-1">Shift Date *</label>
                  <input
                    type="date"
                    required
                    value={rosterData.shift_date}
                    onChange={(e) => setRosterData({ ...rosterData, shift_date: e.target.value })}
                    className="w-full px-4 py-2 border border-green-200 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">Start Time *</label>
                    <input
                      type="time"
                      required
                      value={rosterData.start_time}
                      onChange={(e) => setRosterData({ ...rosterData, start_time: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">End Time *</label>
                    <input
                      type="time"
                      required
                      value={rosterData.end_time}
                      onChange={(e) => setRosterData({ ...rosterData, end_time: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg"
                    />
                  </div>
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowRosterForm(false)}
                    className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 bg-lime-400 text-green-800 px-4 py-2 rounded-lg font-semibold">
                    Create
                  </button>
                </div>
              </form>
            </GlassBox>
          </motion.div>
        </div>
      )}

      {/* Time Off Form Modal */}
      {showTimeOffForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="w-full max-w-md">
            <GlassBox className="p-6">
              <h2 className="text-2xl font-bold text-green-800 mb-4">Request Time Off</h2>
              <form onSubmit={handleCreateTimeOff} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">Start Date *</label>
                    <input
                      type="date"
                      required
                      value={timeOffData.start_date}
                      onChange={(e) => setTimeOffData({ ...timeOffData, start_date: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">End Date *</label>
                    <input
                      type="date"
                      required
                      value={timeOffData.end_date}
                      onChange={(e) => setTimeOffData({ ...timeOffData, end_date: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-green-800 mb-1">Reason *</label>
                  <textarea
                    required
                    value={timeOffData.reason}
                    onChange={(e) => setTimeOffData({ ...timeOffData, reason: e.target.value })}
                    className="w-full px-4 py-2 border border-green-200 rounded-lg"
                    rows={3}
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowTimeOffForm(false)}
                    className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 bg-lime-400 text-green-800 px-4 py-2 rounded-lg font-semibold">
                    Submit
                  </button>
                </div>
              </form>
            </GlassBox>
          </motion.div>
        </div>
      )}
    </div>
  );
}
