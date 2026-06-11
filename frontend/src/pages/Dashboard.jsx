import { useState, useEffect } from 'react';
import { LogIn, LogOut, TrendingUp, Calendar, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI, attendanceAPI } from '../services/api';
import StatsCards from '../components/charts/StatsCards';
import { WeeklyBarChart, StatusPieChart, MonthlyTrendChart } from '../components/charts/AttendanceChart';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Badge from '../components/ui/Badge';

export default function Dashboard() {
  const { user, isStudent } = useAuth();
  const [data, setData] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [todayStatus, setTodayStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = async () => {
    try {
      if (isStudent) {
        const [dashRes, statusRes] = await Promise.all([
          dashboardAPI.getStudentDashboard(),
          attendanceAPI.getTodayStatus(),
        ]);
        setStudentData(dashRes.data.data);
        setTodayStatus(statusRes.data.data);
      } else {
        const { data: dashData } = await dashboardAPI.getStats();
        setData(dashData.data);
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isStudent]);

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      await attendanceAPI.checkIn();
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-in failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    try {
      await attendanceAPI.checkOut();
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-out failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  if (isStudent) {
    return (
      <div className="space-y-6">
        <div className="card bg-gradient-to-r from-primary-600 to-indigo-600 !border-0 text-white">
          <h3 className="text-lg font-semibold">Welcome back, {user?.name}!</h3>
          <p className="mt-1 text-primary-100">Track your attendance and stay on top of your schedule.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="card flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
              <CheckCircle className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Present Days</p>
              <p className="text-2xl font-bold">{studentData?.monthly?.present || 0}</p>
            </div>
          </div>
          <div className="card flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100">
              <Calendar className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Absent Days</p>
              <p className="text-2xl font-bold">{studentData?.monthly?.absent || 0}</p>
            </div>
          </div>
          <div className="card flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100">
              <TrendingUp className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Attendance Rate</p>
              <p className="text-2xl font-bold">{studentData?.monthly?.attendanceRate || 0}%</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="mb-4 text-lg font-semibold">Today's Attendance</h3>
          <div className="flex flex-wrap items-center gap-4">
            {todayStatus?.status && <Badge variant={todayStatus.status}>{todayStatus.status}</Badge>}
            {todayStatus?.checkIn && (
              <span className="text-sm text-gray-500">
                Check-in: {new Date(todayStatus.checkIn).toLocaleTimeString()}
              </span>
            )}
            {todayStatus?.checkOut && (
              <span className="text-sm text-gray-500">
                Check-out: {new Date(todayStatus.checkOut).toLocaleTimeString()}
              </span>
            )}
            <div className="ml-auto flex gap-3">
              <button
                onClick={handleCheckIn}
                disabled={todayStatus?.checkedIn || actionLoading}
                className="btn-success"
              >
                <LogIn className="h-4 w-4" />
                Check In
              </button>
              <button
                onClick={handleCheckOut}
                disabled={!todayStatus?.checkedIn || todayStatus?.checkedOut || actionLoading}
                className="btn-secondary"
              >
                <LogOut className="h-4 w-4" />
                Check Out
              </button>
            </div>
          </div>
        </div>

        {studentData?.recentRecords?.length > 0 && (
          <div className="card">
            <h3 className="mb-4 text-lg font-semibold">Recent Attendance</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500">
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Check In</th>
                    <th className="pb-3 font-medium">Check Out</th>
                  </tr>
                </thead>
                <tbody>
                  {studentData.recentRecords.map((record) => (
                    <tr key={record._id} className="border-b border-gray-100">
                      <td className="py-3">{new Date(record.date).toLocaleDateString()}</td>
                      <td className="py-3"><Badge variant={record.status}>{record.status}</Badge></td>
                      <td className="py-3">{record.checkIn ? new Date(record.checkIn).toLocaleTimeString() : '—'}</td>
                      <td className="py-3">{record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <StatsCards stats={data.overview} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-4 text-lg font-semibold">Weekly Attendance</h3>
          <WeeklyBarChart data={data.weeklyData} />
        </div>
        <div className="card">
          <h3 className="mb-4 text-lg font-semibold">Status Distribution</h3>
          <StatusPieChart data={data.statusDistribution} />
        </div>
      </div>

      <div className="card">
        <h3 className="mb-4 text-lg font-semibold">Monthly Attendance Trend</h3>
        <MonthlyTrendChart data={data.monthlyTrend} />
      </div>
    </div>
  );
}
