import express from 'express';
import { registerUser,loginUser,currentUser, adminLogin } from '../controllers/userController.js';
import ValidateToken from "../middleware/privateRoute.js";

const router = express.Router();

router.route('/register')
.post(registerUser);

router.route('/login')
.post(loginUser);
 
router.route('/admin')
.post(adminLogin);
 
router.route('/current')
.get(ValidateToken,currentUser);

export default router;