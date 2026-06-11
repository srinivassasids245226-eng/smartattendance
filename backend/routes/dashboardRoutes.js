import { Router } from 'express';
import { getDashboardStats, getStudentDashboard } from '../controllers/dashboardController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/stats', authorize('admin', 'teacher'), getDashboardStats);
router.get('/student', authorize('student'), getStudentDashboard);

export default router;
