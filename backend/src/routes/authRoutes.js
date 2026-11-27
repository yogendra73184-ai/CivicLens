import { Router } from 'express';
import { register, login, currentUser } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, currentUser);
export default router;
