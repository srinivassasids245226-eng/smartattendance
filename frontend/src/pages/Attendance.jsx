import { useState, useEffect } from 'react';
import { Search, Filter, LogIn, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { attendanceAPI, usersAPI, classesAPI } from '../services/api';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

export default function Attendance() {
  const { isStudent, isAdmin, isTeacher } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [todayStatus, setTodayStatus] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [filters, setFilters] = useState({ status: '', startDate: '', endDate: '' });
  const [markModal, setMarkModal] = useState(false);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [markData, setMarkData] = useState({ userId: '', status: 'present', notes: '' });

  const fetchRecords = async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const { data } = await attendanceAPI.getAll(params);
      setRecords(data.data);
    } catch (err) {
      console.error('Fetch attendance error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTodayStatus = async () => {
    try {
      const { data } = await attendanceAPI.getTodayStatus();
      setTodayStatus(data.data);
    } catch (err) {
      console.error('Today status error:', err);
    }
  };

  useEffect(() => {
    fetchRecords();
    if (isStudent) fetchTodayStatus();
    if (isAdmin || isTeacher) {
      classesAPI.getAll().then((res) => setClasses(res.data.data));
    }
  }, [filters, isStudent, isAdmin, isTeacher]);

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      await attendanceAPI.checkIn();
      fetchTodayStatus();
      fetchRecords();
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
      fetchTodayStatus();
      fetchRecords();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-out failed');
    } finally {
      setActionLoading(false);
    }
  };

  const loadStudents = async (classId) => {
    setSelectedClass(classId);
    if (classId) {
      const { data } = await usersAPI.getStudentsByClass(classId);
      setStudents(data.data);
    } else {
      setStudents([]);
    }
  };

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    try {
      await attendanceAPI.mark(markData);
      setMarkModal(false);
      setMarkData({ userId: '', status: 'present', notes: '' });
      fetchRecords();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark attendance');
    }
  };

  const handleBulkMark = async (status) => {
    if (!selectedClass || students.length === 0) return;
    try {
      await attendanceAPI.bulkMark({
        records: students.map((s) => ({ userId: s._id, status })),
      });
      fetchRecords();
    } catch (err) {
      alert(err.response?.data?.message || 'Bulk mark failed');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="space-y-6">
      {isStudent && (
        <div className="card flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold">Today's Status</h3>
            <div className="mt-1 flex items-center gap-3">
              {todayStatus?.status ? (
                <Badge variant={todayStatus.status}>{todayStatus.status}</Badge>
              ) : (
                <span className="text-sm text-gray-500">Not marked yet</span>
              )}
              {todayStatus?.checkIn && (
                <span className="text-sm text-gray-500">
                  In: {new Date(todayStatus.checkIn).toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleCheckIn} disabled={todayStatus?.checkedIn || actionLoading} className="btn-success">
              <LogIn className="h-4 w-4" /> Check In
            </button>
            <button
              onClick={handleCheckOut}
              disabled={!todayStatus?.checkedIn || todayStatus?.checkedOut || actionLoading}
              className="btn-secondary"
            >
              <LogOut className="h-4 w-4" /> Check Out
            </button>
          </div>
        </div>
      )}

      {(isAdmin || isTeacher) && (
        <div className="card">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1">
              <label className="label">Select Class</label>
              <select className="input" value={selectedClass} onChange={(e) => loadStudents(e.target.value)}>
                <option value="">Choose a class...</option>
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>{c.name} ({c.code})</option>
                ))}
              </select>
            </div>
            {selectedClass && (
              <>
                <button onClick={() => handleBulkMark('present')} className="btn-success">Mark All Present</button>
                <button onClick={() => handleBulkMark('absent')} className="btn-danger">Mark All Absent</button>
                <button onClick={() => setMarkModal(true)} className="btn-primary">Mark Individual</button>
              </>
            )}
          </div>
        </div>
      )}

      <div className="card">
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <div className="relative flex-1">
            <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              className="input pl-9"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All Statuses</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
              <option value="half-day">Half Day</option>
              <option value="leave">Leave</option>
            </select>
          </div>
          <input
            type="date"
            className="input w-auto"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          />
          <input
            type="date"
            className="input w-auto"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                {!isStudent && <th className="pb-3 font-medium">Student</th>}
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Check In</th>
                <th className="pb-3 font-medium">Check Out</th>
                {!isStudent && <th className="pb-3 font-medium">Marked By</th>}
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500">No attendance records found</td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record._id} className="border-b border-gray-100 hover:bg-gray-50">
                    {!isStudent && (
                      <td className="py-3">
                        <div>
                          <p className="font-medium">{record.user?.name}</p>
                          <p className="text-xs text-gray-500">{record.user?.studentId}</p>
                        </div>
                      </td>
                    )}
                    <td className="py-3">{new Date(record.date).toLocaleDateString()}</td>
                    <td className="py-3"><Badge variant={record.status}>{record.status}</Badge></td>
                    <td className="py-3">{record.checkIn ? new Date(record.checkIn).toLocaleTimeString() : '—'}</td>
                    <td className="py-3">{record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : '—'}</td>
                    {!isStudent && <td className="py-3">{record.markedBy?.name || '—'}</td>}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={markModal} onClose={() => setMarkModal(false)} title="Mark Attendance">
        <form onSubmit={handleMarkAttendance} className="space-y-4">
          <div>
            <label className="label">Student</label>
            <select
              className="input"
              value={markData.userId}
              onChange={(e) => setMarkData({ ...markData, userId: e.target.value })}
              required
            >
              <option value="">Select student...</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>{s.name} ({s.studentId})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select
              className="input"
              value={markData.status}
              onChange={(e) => setMarkData({ ...markData, status: e.target.value })}
            >
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
              <option value="half-day">Half Day</option>
              <option value="leave">Leave</option>
            </select>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              className="input"
              rows={3}
              value={markData.notes}
              onChange={(e) => setMarkData({ ...markData, notes: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setMarkModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Mark Attendance</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
