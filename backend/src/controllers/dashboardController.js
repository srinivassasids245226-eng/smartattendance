import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import Class from '../models/Class.js';
import asyncHandler from '../utils/asyncHandler.js';

const startOfDay = (d) => {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  return date;
};

export const getDashboardStats = asyncHandler(async (req, res) => {
  const today = startOfDay(new Date());
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 6);

  const [totalStudents, totalClasses, todayRecords, weekRecords] = await Promise.all([
    Student.countDocuments({ isActive: true }),
    Class.countDocuments(),
    Attendance.find({ date: today }),
    Attendance.find({ date: { $gte: weekAgo, $lte: today } }),
  ]);

  const todayPresent = todayRecords.filter((r) => r.status === 'present' || r.status === 'late').length;
  const todayTotal = todayRecords.length;
  const todayRate = todayTotal ? Math.round((todayPresent / todayTotal) * 100) : 0;

  const statusBreakdown = { present: 0, absent: 0, late: 0 };
  weekRecords.forEach((r) => {
    statusBreakdown[r.status]++;
  });

  const dailyTrend = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(today);
    day.setDate(day.getDate() - i);
    const dayStart = startOfDay(day);
    const dayRecords = weekRecords.filter((r) => startOfDay(r.date).getTime() === dayStart.getTime());
    const present = dayRecords.filter((r) => r.status === 'present' || r.status === 'late').length;
    dailyTrend.push({
      date: dayStart.toISOString().split('T')[0],
      label: dayStart.toLocaleDateString('en-US', { weekday: 'short' }),
      total: dayRecords.length,
      present,
      rate: dayRecords.length ? Math.round((present / dayRecords.length) * 100) : 0,
    });
  }

  const classStats = await Attendance.aggregate([
    { $match: { date: { $gte: weekAgo, $lte: today } } },
    {
      $group: {
        _id: '$class',
        total: { $sum: 1 },
        present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } },
      },
    },
    { $lookup: { from: 'classes', localField: '_id', foreignField: '_id', as: 'classInfo' } },
    { $unwind: '$classInfo' },
    {
      $project: {
        name: { $concat: ['$classInfo.name', ' - ', '$classInfo.section'] },
        rate: { $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 0] },
        total: 1,
        present: 1,
      },
    },
    { $sort: { rate: -1 } },
    { $limit: 5 },
  ]);

  res.json({
    success: true,
    data: {
      overview: {
        totalStudents,
        totalClasses,
        todayAttendance: todayRate,
        todayMarked: todayTotal,
      },
      statusBreakdown,
      dailyTrend,
      classStats,
    },
  });
});
