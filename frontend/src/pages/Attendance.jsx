import { useEffect, useState } from 'react';
import { Save, CheckCircle, XCircle, Clock } from 'lucide-react';
import { classAPI, attendanceAPI } from '../services/api';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { Card, CardHeader, CardBody } from '../components/ui/Card';

const statusOptions = [
  { value: 'present', label: 'Present', icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  { value: 'absent', label: 'Absent', icon: XCircle, color: 'text-red-600 bg-red-50 border-red-200' },
  { value: 'late', label: 'Late', icon: Clock, color: 'text-amber-600 bg-amber-50 border-amber-200' },
];

export default function Attendance() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMap, setStatusMap] = useState({});

  useEffect(() => {
    classAPI.getAll().then(({ data }) => setClasses(data.data));
  }, []);

  useEffect(() => {
    if (!selectedClass) return;

    const fetchAttendance = async () => {
      setLoading(true);
      try {
        const { data } = await attendanceAPI.getByClass(selectedClass, date);
        setRecords(data.data);
        const map = {};
        data.data.forEach(({ student, attendance }) => {
          map[student._id] = attendance?.status || 'present';
        });
        setStatusMap(map);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, [selectedClass, date]);

  const handleStatusChange = (studentId, status) => {
    setStatusMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status) => {
    const map = {};
    records.forEach(({ student }) => {
      map[student._id] = status;
    });
    setStatusMap(map);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await attendanceAPI.mark({
        classId: selectedClass,
        date,
        records: Object.entries(statusMap).map(([studentId, status]) => ({
          studentId,
          status,
        })),
      });
      alert('Attendance saved successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const classOptions = classes.map((c) => ({
    value: c._id,
    label: `${c.name} - ${c.section} (${c.subject})`,
  }));

  const presentCount = Object.values(statusMap).filter((s) => s === 'present').length;
  const absentCount = Object.values(statusMap).filter((s) => s === 'absent').length;
  const lateCount = Object.values(statusMap).filter((s) => s === 'late').length;

  return (
    <div className="page-container space-y-6">
      <Card>
        <CardBody>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <Select
              label="Select Class"
              className="flex-1"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              placeholder="Choose a class..."
              options={classOptions}
            />
            <Input
              label="Date"
              type="date"
              className="w-full sm:w-48"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </CardBody>
      </Card>

      {!selectedClass ? (
        <Card>
          <EmptyState
            title="Select a class"
            description="Choose a class and date to mark attendance"
          />
        </Card>
      ) : loading ? (
        <Spinner />
      ) : (
        <>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <Badge variant="present">{presentCount} Present</Badge>
              <Badge variant="absent">{absentCount} Absent</Badge>
              <Badge variant="late">{lateCount} Late</Badge>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => markAll('present')}>
                Mark All Present
              </Button>
              <Button onClick={handleSave} loading={saving}>
                <Save className="h-4 w-4" />
                Save Attendance
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader title="Student List" subtitle={`${records.length} students enrolled`} />
            <div className="divide-y divide-slate-100">
              {records.map(({ student }) => (
                <div
                  key={student._id}
                  className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-900">{student.name}</p>
                    <p className="text-sm text-slate-500">{student.rollNumber}</p>
                  </div>
                  <div className="flex gap-2">
                    {statusOptions.map(({ value, label, icon: Icon, color }) => (
                      <button
                        key={value}
                        onClick={() => handleStatusChange(student._id, value)}
                        className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                          statusMap[student._id] === value
                            ? color
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
