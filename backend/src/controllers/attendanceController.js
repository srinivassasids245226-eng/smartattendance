import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const startOfDay = (dateStr) => {
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const getAttendanceByClass = asyncHandler(async (req, res) => {
  const { classId } = req.params;
  const date = startOfDay(req.query.date || new Date());

  const students = await Student.find({ class: classId, isActive: true }).sort({ rollNumber: 1 });
  const records = await Attendance.find({ class: classId, date }).populate('student', 'name rollNumber');

  const recordMap = Object.fromEntries(records.map((r) => [r.student._id.toString(), r]));

  const data = students.map((student) => ({
    student,
    attendance: recordMap[student._id.toString()] || null,
  }));

  res.json({ success: true, date, data });
});

export const markAttendance = asyncHandler(async (req, res) => {
  const { classId, date, records } = req.body;

  if (!classId || !date || !records?.length) {
    throw new ApiError(400, 'classId, date, and records are required');
  }

  const attendanceDate = startOfDay(date);
  const ops = records.map((record) => ({
    updateOne: {
      filter: { student: record.studentId, class: classId, date: attendanceDate },
      update: {
        $set: {
          status: record.status,
          remarks: record.remarks || '',
          markedBy: req.user._id,
        },
      },
      upsert: true,
    },
  }));

  await Attendance.bulkWrite(ops);
  res.json({ success: true, message: 'Attendance saved successfully' });
});

export const getStudentAttendance = asyncHandler(async (req, res) => {
  const { studentId } = req.params;
  const records = await Attendance.find({ student: studentId })
    .populate('class', 'name section subject')
    .sort({ date: -1 })
    .limit(30);

  const total = records.length;
  const present = records.filter((r) => r.status === 'present').length;
  const absent = records.filter((r) => r.status === 'absent').length;
  const late = records.filter((r) => r.status === 'late').length;

  res.json({
    success: true,
    data: records,
    summary: { total, present, absent, late, rate: total ? Math.round((present / total) * 100) : 0 },
  });
});

export const getAttendanceReport = asyncHandler(async (req, res) => {
  const { classId, startDate, endDate } = req.query;
  const filter = {};

  if (classId) filter.class = classId;
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = startOfDay(startDate);
    if (endDate) {
      const end = startOfDay(endDate);
      end.setHours(23, 59, 59, 999);
      filter.date.$lte = end;
    }
  }

  const records = await Attendance.find(filter)
    .populate('student', 'name rollNumber')
    .populate('class', 'name section')
    .sort({ date: -1 });

  res.json({ success: true, count: records.length, data: records });
});
