const variants = {
  present: 'bg-emerald-100 text-emerald-700',
  absent: 'bg-red-100 text-red-700',
  late: 'bg-amber-100 text-amber-700',
  'half-day': 'bg-orange-100 text-orange-700',
  leave: 'bg-blue-100 text-blue-700',
  admin: 'bg-purple-100 text-purple-700',
  teacher: 'bg-indigo-100 text-indigo-700',
  student: 'bg-gray-100 text-gray-700',
};

export default function Badge({ children, variant = 'student' }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${variants[variant] || variants.student}`}>
      {children}
    </span>
  );
}
