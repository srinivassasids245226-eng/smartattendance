import { Router } from 'express';
import {
  checkIn,
  checkOut,
  markAttendance,
  bulkMarkAttendance,
  getAttendance,
  getTodayStatus,
} from '../controllers/attendanceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/today', getTodayStatus);
router.post('/check-in', authorize('student', 'teacher', 'admin'), checkIn);
router.post('/check-out', authorize('student', 'teacher', 'admin'), checkOut);
router.get('/', getAttendance);
router.post('/mark', authorize('admin', 'teacher'), markAttendance);
router.post('/bulk-mark', authorize('admin', 'teacher'), bulkMarkAttendance);

export default router;
