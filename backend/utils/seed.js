import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Class from '../models/Class.js';
import Attendance from '../models/Attendance.js';

const seed = async () => {
  await connectDB();

  await Promise.all([Attendance.deleteMany(), User.deleteMany(), Class.deleteMany()]);
  console.log('Cleared existing data');

  const csClass = await Class.create({
    name: 'Computer Science 101',
    code: 'CS101',
    department: 'Computer Science',
    schedule: 'Mon-Fri 9:00 AM - 5:00 PM',
    description: 'Introduction to Computer Science',
  });

  const eeClass = await Class.create({
    name: 'Electrical Engineering 201',
    code: 'EE201',
    department: 'Electrical Engineering',
    schedule: 'Mon-Fri 8:00 AM - 4:00 PM',
    description: 'Circuit Analysis',
  });

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@attendance.com',
    password: 'admin123',
    role: 'admin',
    department: 'Administration',
  });

  const teacher = await User.create({
    name: 'Dr. Sarah Johnson',
    email: 'teacher@attendance.com',
    password: 'teacher123',
    role: 'teacher',
    department: 'Computer Science',
  });

  await Class.findByIdAndUpdate(csClass._id, { teacher: teacher._id });

  const students = await User.create([
    {
      name: 'John Smith',
      email: 'john@student.com',
      password: 'student123',
      role: 'student',
      studentId: 'STU001',
      department: 'Computer Science',
      class: csClass._id,
    },
    {
      name: 'Emily Davis',
      email: 'emily@student.com',
      password: 'student123',
      role: 'student',
      studentId: 'STU002',
      department: 'Computer Science',
      class: csClass._id,
    },
    {
      name: 'Michael Brown',
      email: 'michael@student.com',
      password: 'student123',
      role: 'student',
      studentId: 'STU003',
      department: 'Electrical Engineering',
      class: eeClass._id,
    },
    {
      name: 'Sarah Wilson',
      email: 'sarah@student.com',
      password: 'student123',
      role: 'student',
      studentId: 'STU004',
      department: 'Computer Science',
      class: csClass._id,
    },
    {
      name: 'David Lee',
      email: 'david@student.com',
      password: 'student123',
      role: 'student',
      studentId: 'STU005',
      department: 'Electrical Engineering',
      class: eeClass._id,
    },
  ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    for (const student of students) {
      const statuses = ['present', 'present', 'present', 'late', 'absent'];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const recordDate = new Date(date);

      const checkIn =
        status !== 'absent'
          ? new Date(recordDate.getFullYear(), recordDate.getMonth(), recordDate.getDate(), 9, Math.floor(Math.random() * 60))
          : undefined;
      const checkOut =
        status === 'present'
          ? new Date(recordDate.getFullYear(), recordDate.getMonth(), recordDate.getDate(), 17, Math.floor(Math.random() * 60))
          : undefined;

      await Attendance.create({
        user: student._id,
        class: student.class,
        date: recordDate,
        status,
        checkIn,
        checkOut,
        markedBy: teacher._id,
      });
    }
  }

  console.log('\n✅ Database seeded successfully!\n');
  console.log('Demo Accounts:');
  console.log('  Admin:   admin@attendance.com / admin123');
  console.log('  Teacher: teacher@attendance.com / teacher123');
  console.log('  Student: john@student.com / student123\n');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
