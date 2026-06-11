import Attendance from '../models/Attendance.js';
import User from '../models/User.js';

const getStartOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const getEndOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

export const checkIn = async (req, res, next) => {
  try {
    const today = getStartOfDay();
    const now = new Date();
    const lateThreshold = new Date(today);
    lateThreshold.setHours(9, 30, 0, 0);

    let attendance = await Attendance.findOne({ user: req.user._id, date: today });

    if (attendance?.checkIn) {
      return res.status(400).json({ success: false, message: 'Already checked in today' });
    }

    const status = now > lateThreshold ? 'late' : 'present';

    if (attendance) {
      attendance.checkIn = now;
      attendance.status = status;
      await attendance.save();
    } else {
      attendance = await Attendance.create({
        user: req.user._id,
        class: req.user.class,
        date: today,
        checkIn: now,
        status,
      });
    }

    await attendance.populate('user', 'name email studentId');
    res.status(201).json({ success: true, data: attendance });
  } catch (error) {
    next(error);
  }
};

export const checkOut = async (req, res, next) => {
  try {
    const today = getStartOfDay();
    const attendance = await Attendance.findOne({ user: req.user._id, date: today });

    if (!attendance?.checkIn) {
      return res.status(400).json({ success: false, message: 'Must check in first' });
    }

    if (attendance.checkOut) {
      return res.status(400).json({ success: false, message: 'Already checked out today' });
    }

    attendance.checkOut = new Date();
    await attendance.save();
    await attendance.populate('user', 'name email studentId');

    res.json({ success: true, data: attendance });
  } catch (error) {
    next(error);
  }
};

export const markAttendance = async (req, res, next) => {
  try {
    const { userId, date, status, notes } = req.body;
    const attendanceDate = getStartOfDay(date || new Date());

    const student = await User.findById(userId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const attendance = await Attendance.findOneAndUpdate(
      { user: userId, date: attendanceDate },
      {
        user: userId,
        class: student.class,
        date: attendanceDate,
        status: status || 'present',
        markedBy: req.user._id,
        notes,
        ...(status === 'present' && { checkIn: new Date() }),
      },
      { new: true, upsert: true, runValidators: true }
    )
      .populate('user', 'name email studentId department')
      .populate('markedBy', 'name');

    res.json({ success: true, data: attendance });
  } catch (error) {
    next(error);
  }
};

export const bulkMarkAttendance = async (req, res, next) => {
  try {
    const { records, date } = req.body;
    const attendanceDate = getStartOfDay(date || new Date());
    const results = [];

    for (const record of records) {
      const student = await User.findById(record.userId);
      if (!student) continue;

      const attendance = await Attendance.findOneAndUpdate(
        { user: record.userId, date: attendanceDate },
        {
          user: record.userId,
          class: student.class,
          date: attendanceDate,
          status: record.status,
          markedBy: req.user._id,
          notes: record.notes,
        },
        { new: true, upsert: true, runValidators: true }
      ).populate('user', 'name email studentId');

      results.push(attendance);
    }

    res.json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};

export const getAttendance = async (req, res, next) => {
  try {
    const { startDate, endDate, userId, status, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (req.user.role === 'student') {
      filter.user = req.user._id;
    } else if (userId) {
      filter.user = userId;
    }

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = getStartOfDay(startDate);
      if (endDate) filter.date.$lte = getEndOfDay(endDate);
    }

    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [records, total] = await Promise.all([
      Attendance.find(filter)
        .populate('user', 'name email studentId department')
        .populate('class', 'name code')
        .populate('markedBy', 'name')
        .sort({ date: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Attendance.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: records,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getTodayStatus = async (req, res, next) => {
  try {
    const today = getStartOfDay();
    const attendance = await Attendance.findOne({ user: req.user._id, date: today });

    res.json({
      success: true,
      data: {
        checkedIn: !!attendance?.checkIn,
        checkedOut: !!attendance?.checkOut,
        checkIn: attendance?.checkIn,
        checkOut: attendance?.checkOut,
        status: attendance?.status || null,
      },
    });
  } catch (error) {
    next(error);
  }
};
