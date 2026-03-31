import asyncHandler from "express-async-handler";

// Middleware to allow only admins
export const adminOnly = asyncHandler((req, res, next) => {
  if (!req.user) {
    res.status(401);
    throw new Error("Not authorized, no user info");
  }

  // Support two admin token styles:
  // - `req.user.isAdmin === true` (from a full user object)
  // - `req.user.role === 'admin'` (from simple admin token)
  const isAdminFlag = req.user.isAdmin === true;
  const isAdminRole = req.user.role === 'admin';
  if (!isAdminFlag && !isAdminRole) {
    res.status(403); // Forbidden
    throw new Error("Admin access only");
  }

  next();
});
