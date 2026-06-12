import { useEffect, useState } from 'react';
import { Download, FileBarChart } from 'lucide-react';
import { classAPI, attendanceAPI } from '../services/api';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { Card, CardHeader } from '../components/ui/Card';

export default function Reports() {
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({
    classId: '',
    startDate: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    classAPI.getAll().then(({ data }) => setClasses(data.data));
  }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const { data } = await attendanceAPI.getReport(filters);
      setRecords(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const classOptions = classes.map((c) => ({
    value: c._id,
    label: `${c.name} - ${c.section}`,
  }));

  const exportCSV = () => {
    if (!records.length) return;
    const headers = ['Date', 'Student', 'Roll Number', 'Class', 'Status'];
    const rows = records.map((r) => [
      new Date(r.date).toLocaleDateString(),
      r.student?.name,
      r.student?.rollNumber,
      r.class ? `${r.class.name} - ${r.class.section}` : '',
      r.status,
    ]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${filters.startDate}-${filters.endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-container space-y-6">
      <Card>
        <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-end">
          <Select
            label="Class"
            className="flex-1"
            value={filters.classId}
            onChange={(e) => setFilters({ ...filters, classId: e.target.value })}
            placeholder="All Classes"
            options={classOptions}
          />
          <Input
            label="Start Date"
            type="date"
            className="w-full sm:w-40"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          />
          <Input
            label="End Date"
            type="date"
            className="w-full sm:w-40"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          />
          <Button onClick={fetchReport} loading={loading}>
            Generate
          </Button>
          <Button variant="secondary" onClick={exportCSV} disabled={!records.length}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader title="Attendance Records" subtitle={`${records.length} records found`} />
        {loading ? (
          <Spinner />
        ) : records.length === 0 ? (
          <EmptyState
            icon={FileBarChart}
            title="No records found"
            description="Try adjusting your filters or mark some attendance first"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-6 py-3 font-medium text-slate-500">Date</th>
                  <th className="px-6 py-3 font-medium text-slate-500">Student</th>
                  <th className="px-6 py-3 font-medium text-slate-500">Roll No.</th>
                  <th className="px-6 py-3 font-medium text-slate-500">Class</th>
                  <th className="px-6 py-3 font-medium text-slate-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((record) => (
                  <tr key={record._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 text-slate-700">
                      {new Date(record.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {record.student?.name}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{record.student?.rollNumber}</td>
                    <td className="px-6 py-4 text-slate-700">
                      {record.class ? `${record.class.name} - ${record.class.section}` : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={record.status}>{record.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
