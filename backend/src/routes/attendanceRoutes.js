import { Router } from 'express';
import {
  getAttendanceByClass,
  markAttendance,
  getStudentAttendance,
  getAttendanceReport,
} from '../controllers/attendanceController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/report', getAttendanceReport);
router.post('/mark', markAttendance);
router.get('/student/:studentId', getStudentAttendance);
router.get('/class/:classId', getAttendanceByClass);

export default router;
