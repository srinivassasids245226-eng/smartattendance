import { useEffect, useState } from 'react';
import { Users, GraduationCap, TrendingUp, ClipboardCheck } from 'lucide-react';
import { dashboardAPI } from '../services/api';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import AttendanceTrendChart from '../components/charts/AttendanceTrendChart';
import StatusPieChart from '../components/charts/StatusPieChart';
import ClassBarChart from '../components/charts/ClassBarChart';

const statCards = [
  { key: 'totalStudents', label: 'Total Students', icon: Users, color: 'bg-blue-500' },
  { key: 'totalClasses', label: 'Total Classes', icon: GraduationCap, color: 'bg-emerald-500' },
  { key: 'todayAttendance', label: "Today's Attendance", icon: TrendingUp, color: 'bg-amber-500', suffix: '%' },
  { key: 'todayMarked', label: 'Marked Today', icon: ClipboardCheck, color: 'bg-purple-500' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI
      .getStats()
      .then(({ data }) => setStats(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="page-container space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ key, label, icon: Icon, color, suffix = '' }) => (
          <Card key={key}>
            <CardBody className="flex items-center gap-4 !p-5">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
                <Icon className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="text-2xl font-bold text-slate-900">
                  {stats?.overview?.[key] ?? 0}{suffix}
                </p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Weekly Attendance Trend" subtitle="Last 7 days attendance rate" />
          <CardBody>
            <AttendanceTrendChart data={stats?.dailyTrend || []} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Status Breakdown" subtitle="This week's attendance distribution" />
          <CardBody>
            <StatusPieChart data={stats?.statusBreakdown || {}} />
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Class Performance" subtitle="Attendance rate by class (this week)" />
        <CardBody>
          <ClassBarChart data={stats?.classStats || []} />
        </CardBody>
      </Card>
    </div>
  );
}
