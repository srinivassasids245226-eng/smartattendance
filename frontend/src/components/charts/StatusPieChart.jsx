import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const COLORS = { present: '#10b981', absent: '#ef4444', late: '#f59e0b' };

export default function StatusPieChart({ data }) {
  const chartData = [
    { name: 'Present', value: data.present || 0, color: COLORS.present },
    { name: 'Absent', value: data.absent || 0, color: COLORS.absent },
    { name: 'Late', value: data.late || 0, color: COLORS.late },
  ].filter((d) => d.value > 0);

  if (!chartData.length) {
    return (
      <div className="flex h-[300px] items-center justify-center text-sm text-slate-500">
        No attendance data this week
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={4}
          dataKey="value"
        >
          {chartData.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
