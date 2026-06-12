import { Router } from 'express';
import {
  getClasses,
  getClass,
  createClass,
  updateClass,
  deleteClass,
} from '../controllers/classController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.route('/').get(getClasses).post(createClass);
router.route('/:id').get(getClass).put(updateClass).delete(deleteClass);

export default router;
