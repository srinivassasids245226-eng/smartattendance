import Class from '../models/Class.js';
import Student from '../models/Student.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getClasses = asyncHandler(async (req, res) => {
  const classes = await Class.find()
    .populate('teacher', 'name email')
    .sort({ name: 1, section: 1 });

  const counts = await Student.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$class', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));

  const data = classes.map((cls) => ({
    ...cls.toObject(),
    studentCount: countMap[cls._id.toString()] || 0,
  }));

  res.json({ success: true, count: data.length, data });
});

export const getClass = asyncHandler(async (req, res) => {
  const cls = await Class.findById(req.params.id).populate('teacher', 'name email');
  if (!cls) throw new ApiError(404, 'Class not found');
  res.json({ success: true, data: cls });
});

export const createClass = asyncHandler(async (req, res) => {
  const payload = { ...req.body, teacher: req.body.teacher || req.user._id };
  const cls = await Class.create(payload);
  await cls.populate('teacher', 'name email');
  res.status(201).json({ success: true, data: cls });
});

export const updateClass = asyncHandler(async (req, res) => {
  const cls = await Class.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('teacher', 'name email');

  if (!cls) throw new ApiError(404, 'Class not found');
  res.json({ success: true, data: cls });
});

export const deleteClass = asyncHandler(async (req, res) => {
  const cls = await Class.findByIdAndDelete(req.params.id);
  if (!cls) throw new ApiError(404, 'Class not found');
  res.json({ success: true, message: 'Class deleted' });
});
