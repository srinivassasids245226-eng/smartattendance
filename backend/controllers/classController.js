import Class from '../models/Class.js';
import User from '../models/User.js';

export const getClasses = async (req, res, next) => {
  try {
    const classes = await Class.find({ isActive: true })
      .populate('teacher', 'name email')
      .sort({ name: 1 });

    const classesWithCount = await Promise.all(
      classes.map(async (cls) => {
        const studentCount = await User.countDocuments({
          class: cls._id,
          role: 'student',
          isActive: true,
        });
        return { ...cls.toObject(), studentCount };
      })
    );

    res.json({ success: true, data: classesWithCount });
  } catch (error) {
    next(error);
  }
};

export const getClassById = async (req, res, next) => {
  try {
    const cls = await Class.findById(req.params.id).populate('teacher', 'name email');

    if (!cls) {
      return res.status(404).json({ success: false, message: 'Class not found' });
    }

    res.json({ success: true, data: cls });
  } catch (error) {
    next(error);
  }
};

export const createClass = async (req, res, next) => {
  try {
    const cls = await Class.create(req.body);
    await cls.populate('teacher', 'name email');
    res.status(201).json({ success: true, data: cls });
  } catch (error) {
    next(error);
  }
};

export const updateClass = async (req, res, next) => {
  try {
    const cls = await Class.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('teacher', 'name email');

    if (!cls) {
      return res.status(404).json({ success: false, message: 'Class not found' });
    }

    res.json({ success: true, data: cls });
  } catch (error) {
    next(error);
  }
};

export const deleteClass = async (req, res, next) => {
  try {
    const cls = await Class.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!cls) {
      return res.status(404).json({ success: false, message: 'Class not found' });
    }

    res.json({ success: true, message: 'Class deactivated successfully' });
  } catch (error) {
    next(error);
  }
};
