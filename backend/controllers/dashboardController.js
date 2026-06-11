import Attendance from '../models/Attendance.js';
import User from '../models/User.js';
import Class from '../models/Class.js';

const getStartOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const today = getStartOfDay();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 6);

    const [totalStudents, totalTeachers, totalClasses, todayAttendance] = await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      User.countDocuments({ role: 'teacher', isActive: true }),
      Class.countDocuments({ isActive: true }),
      Attendance.find({ date: today }).populate('user', 'name'),
    ]);

    const presentToday = todayAttendance.filter((a) => ['present', 'late'].includes(a.status)).length;
    const absentToday = totalStudents - presentToday;
    const lateToday = todayAttendance.filter((a) => a.status === 'late').length;
    const attendanceRate = totalStudents > 0 ? Math.round((presentToday / totalStudents) * 100) : 0;

    const weeklyData = await Attendance.aggregate([
      { $match: { date: { $gte: weekAgo, $lte: today } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const statusDistribution = await Attendance.aggregate([
      { $match: { date: { $gte: weekAgo } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const monthlyTrend = await Attendance.aggregate([
      {
        $match: {
          date: {
            $gte: new Date(new Date().setMonth(new Date().getMonth() - 5, 1)),
          },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          month: '$_id',
          rate: { $round: [{ $multiply: [{ $divide: ['$present', { $max: ['$total', 1] }] }, 100] }, 1] },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalStudents,
          totalTeachers,
          totalClasses,
          presentToday,
          absentToday,
          lateToday,
          attendanceRate,
        },
        weeklyData: weeklyData.map((d) => ({
          date: d._id,
          present: d.present,
          absent: d.absent,
          late: d.late,
        })),
        statusDistribution: statusDistribution.map((d) => ({
          status: d._id,
          count: d.count,
        })),
        monthlyTrend,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentDashboard = async (req, res, next) => {
  try {
    const today = getStartOfDay();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [todayRecord, monthlyRecords] = await Promise.all([
      Attendance.findOne({ user: req.user._id, date: today }),
      Attendance.find({ user: req.user._id, date: { $gte: monthStart } }).sort({ date: 1 }),
    ]);

    const present = monthlyRecords.filter((r) => ['present', 'late'].includes(r.status)).length;
    const absent = monthlyRecords.filter((r) => r.status === 'absent').length;
    const late = monthlyRecords.filter((r) => r.status === 'late').length;
    const total = monthlyRecords.length;
    const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0;

    res.json({
      success: true,
      data: {
        today: todayRecord,
        monthly: { present, absent, late, total, attendanceRate },
        recentRecords: monthlyRecords.slice(-7),
      },
    });
  } catch (error) {
    next(error);
  }
};
