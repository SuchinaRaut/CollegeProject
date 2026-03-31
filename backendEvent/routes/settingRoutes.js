import express from 'express';
import { getProfile, updateProfile, changePassword, updateSettings } from '../controllers/settingController.js';
import ValidateToken from '../middleware/privateRoute.js';

const router = express.Router();

router.use(ValidateToken);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);
router.put('/settings', updateSettings);

export default router;
