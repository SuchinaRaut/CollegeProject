import express from "express";
import { createRequest,viewRequest,approveRequest, paymentSuccess, getAllEventRequests, declineRequest, getMyEventRequests } from "../controllers/eventRequestController.js";

import ValidateToken from "../middleware/privateRoute.js";

const router = express.Router();

// Admin: get all event requests (with user info)
router.get("/all", ValidateToken, getAllEventRequests);

// User: get their own event requests
router.get("/my", ValidateToken, getMyEventRequests);

// Create request
router.post("/", ValidateToken, createRequest);

// Admin: view requests
router.get("/",ValidateToken, viewRequest);

router.post("/payment-success", ValidateToken, paymentSuccess);

// Admin: approve request
router.put("/:id/approve",ValidateToken,approveRequest );

// Admin: decline event request
router.put("/:id/decline", ValidateToken, declineRequest);



export default router;
