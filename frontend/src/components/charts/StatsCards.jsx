import { Users, UserCheck, UserX, Clock, GraduationCap, TrendingUp } from 'lucide-react';

const icons = {
  students: Users,
  teachers: GraduationCap,
  classes: GraduationCap,
  present: UserCheck,
  absent: UserX,
  late: Clock,
  rate: TrendingUp,
};

const colors = {
  students: 'bg-blue-500',
  teachers: 'bg-indigo-500',
  classes: 'bg-purple-500',
  present: 'bg-emerald-500',
  absent: 'bg-red-500',
  late: 'bg-amber-500',
  rate: 'bg-primary-500',
};

export default function StatsCards({ stats }) {
  const cards = [
    { key: 'students', label: 'Total Students', value: stats.totalStudents },
    { key: 'teachers', label: 'Teachers', value: stats.totalTeachers },
    { key: 'classes', label: 'Classes', value: stats.totalClasses },
    { key: 'present', label: 'Present Today', value: stats.presentToday },
    { key: 'absent', label: 'Absent Today', value: stats.absentToday },
    { key: 'rate', label: 'Attendance Rate', value: `${stats.attendanceRate}%` },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => {
        const Icon = icons[card.key];
        return (
          <div key={card.key} className="card flex items-center gap-4 !p-4">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colors[card.key]} text-white`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
