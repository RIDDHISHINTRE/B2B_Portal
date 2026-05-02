const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getAllUsers,
  getCommandCentreStats,
  getAllBusinesses,
  updateBusinessStatus,
  toggleBusinessFeature,
  getEmailTemplates,
  createEmailTemplate,
  updateEmailTemplate,
  deleteEmailTemplate,
  getEmailLogs,
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getAdminSettings,
  updateAdminSettings,
  sendEmailCampaign,
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

// Dashboard stats
router.get("/stats", protect, adminOnly, getDashboardStats);

// Command centre stats
router.get("/command-centre/stats", protect, adminOnly, getCommandCentreStats);

// Users
router.get("/users", protect, adminOnly, getAllUsers);

// Businesses
router.get("/businesses", protect, adminOnly, getAllBusinesses);
router.put("/businesses/:id/status", protect, adminOnly, updateBusinessStatus);
router.put("/businesses/:id/feature", protect, adminOnly, toggleBusinessFeature);

// Email Templates
router.get("/email-templates", protect, adminOnly, getEmailTemplates);
router.post("/email-templates", protect, adminOnly, createEmailTemplate);
router.put("/email-templates/:id", protect, adminOnly, updateEmailTemplate);
router.delete("/email-templates/:id", protect, adminOnly, deleteEmailTemplate);
router.get("/email-logs", protect, adminOnly, getEmailLogs);

// Testimonials
router.get("/testimonials", protect, adminOnly, getTestimonials);
router.post("/testimonials", protect, adminOnly, createTestimonial);
router.put("/testimonials/:id", protect, adminOnly, updateTestimonial);
router.delete("/testimonials/:id", protect, adminOnly, deleteTestimonial);

// Settings
router.get("/settings", protect, adminOnly, getAdminSettings);
router.put("/settings", protect, adminOnly, updateAdminSettings);

// Send Email
router.post("/send-email", protect, adminOnly, sendEmailCampaign);

module.exports = router;