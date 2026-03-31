// routes/adminRoutes.js
import express from 'express';
import { getEventRegistrations,createRegistration,getMyTickets,approveRegistration} from '../controllers/adminController.js';
import { getAdminDashboard } from '../controllers/dashboardController.js';
import ValidateToken from '../middleware/privateRoute.js';
import { adminOnly } from '../middleware/adminOnly.js';
const router = express.Router();

router.get("/my-tickets", ValidateToken, getMyTickets);

router.get("/dashboard", ValidateToken, getAdminDashboard);
// GET registrations for a specific event
router.get('/:eventId', ValidateToken, getEventRegistrations);
router.post('/:eventId', ValidateToken, createRegistration);
router.put("/approve/:registrationId", ValidateToken, adminOnly, approveRegistration);

export default router;
