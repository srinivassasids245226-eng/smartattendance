import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Class from './models/Class.js';
import Student from './models/Student.js';
import Attendance from './models/Attendance.js';

const seed = async () => {
  await connectDB();
  await mongoose.connection.dropDatabase();

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@attendance.com',
    password: 'admin123',
    role: 'admin',
  });

  const teacher = await User.create({
    name: 'Jane Teacher',
    email: 'teacher@attendance.com',
    password: 'teacher123',
    role: 'teacher',
  });

  const classes = await Class.insertMany([
    { name: 'Computer Science', section: 'A', subject: 'Data Structures', schedule: 'Mon-Fri 9:00 AM', teacher: teacher._id },
    { name: 'Computer Science', section: 'B', subject: 'Algorithms', schedule: 'Mon-Fri 11:00 AM', teacher: teacher._id },
    { name: 'Information Technology', section: 'A', subject: 'Web Development', schedule: 'Mon-Fri 2:00 PM', teacher: admin._id },
  ]);

  const studentData = [
    { name: 'Alice Johnson', rollNumber: 'CS-A-001', email: 'alice@student.com', class: classes[0]._id },
    { name: 'Bob Smith', rollNumber: 'CS-A-002', email: 'bob@student.com', class: classes[0]._id },
    { name: 'Carol Williams', rollNumber: 'CS-A-003', email: 'carol@student.com', class: classes[0]._id },
    { name: 'David Brown', rollNumber: 'CS-A-004', email: 'david@student.com', class: classes[0]._id },
    { name: 'Eva Davis', rollNumber: 'CS-A-005', email: 'eva@student.com', class: classes[0]._id },
    { name: 'Frank Miller', rollNumber: 'CS-B-001', email: 'frank@student.com', class: classes[1]._id },
    { name: 'Grace Wilson', rollNumber: 'CS-B-002', email: 'grace@student.com', class: classes[1]._id },
    { name: 'Henry Moore', rollNumber: 'CS-B-003', email: 'henry@student.com', class: classes[1]._id },
    { name: 'Ivy Taylor', rollNumber: 'IT-A-001', email: 'ivy@student.com', class: classes[2]._id },
    { name: 'Jack Anderson', rollNumber: 'IT-A-002', email: 'jack@student.com', class: classes[2]._id },
  ];

  const students = await Student.insertMany(studentData);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const statuses = ['present', 'present', 'present', 'absent', 'late'];

  const attendanceRecords = [];
  for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {
    const date = new Date(today);
    date.setDate(date.getDate() - dayOffset);

    for (const student of students.slice(0, 5)) {
      attendanceRecords.push({
        student: student._id,
        class: student.class,
        date,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        markedBy: teacher._id,
      });
    }
  }

  await Attendance.insertMany(attendanceRecords);

  console.log('Database seeded successfully!');
  console.log('Admin: admin@attendance.com / admin123');
  console.log('Teacher: teacher@attendance.com / teacher123');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
