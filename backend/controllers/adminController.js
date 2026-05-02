const User = require("../models/User");
const Business = require("../models/Business");
const Service = require("../models/Service");
const EmailTemplate = require("../models/EmailTemplate");
const EmailLog = require("../models/EmailLog");
const Testimonial = require("../models/Testimonial");
const AdminSettings = require("../models/AdminSettings");
const sendEmail = require("../utils/sendEmail");

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBusinesses = await Business.countDocuments();
    const totalPendingBusinesses = await Business.countDocuments({ verificationStatus: "pending" });
    const totalApprovedBusinesses = await Business.countDocuments({ verificationStatus: "approved" });
    const totalRejectedBusinesses = await Business.countDocuments({ verificationStatus: "rejected" });
    const totalActiveServices = await Service.countDocuments({ isActive: true });

    res.status(200).json({
      totalUsers,
      totalBusinesses,
      totalPendingBusinesses,
      totalApprovedBusinesses,
      totalRejectedBusinesses,
      totalActiveServices,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password"); // Exclude passwords
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===== COMMAND CENTRE FUNCTIONS =====

// Get command centre stats
exports.getCommandCentreStats = async (req, res) => {
  try {
    const totalBusinesses = await Business.countDocuments();
    const activeBusinesses = await Business.countDocuments({ verificationStatus: "approved" });
    const totalRevenue = 1200000; // Placeholder - would need actual revenue tracking
    const activeShops = activeBusinesses; // Assuming approved = active

    res.status(200).json({
      totalBusinesses,
      totalRevenue,
      activeShops,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all businesses for admin
exports.getAllBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find()
      .populate("userId", "name email")
      .populate("serviceId", "name price")
      .sort({ createdAt: -1 });

    // Transform data to match frontend expectations
    const transformedBusinesses = businesses.map((biz, index) => ({
      id: biz._id.toString(),
      bizId: `BIZ-${String(9900 + index).padStart(4, '0')}`, // Generate consistent IDs
      initials: biz.businessName.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2),
      name: biz.businessName,
      category: biz.category,
      status: biz.verificationStatus === 'approved' ? 'Active' : biz.verificationStatus === 'pending' ? 'Pending' : 'Rejected',
      growth: Math.floor(Math.random() * 100), // Placeholder - would need actual growth tracking
      location: `${biz.city}, India`,
      plan: biz.serviceId?.name || 'Basic',
      joined: biz.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      features: {
        payments: true, // Placeholder
        inventory: true,
        delivery: false,
        loyalty: true,
      }
    }));

    res.status(200).json(transformedBusinesses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update business verification status
exports.updateBusinessStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    const business = await Business.findByIdAndUpdate(
      id,
      {
        verificationStatus: status,
        rejectionReason: status === 'rejected' ? rejectionReason : ''
      },
      { new: true }
    );

    if (!business) {
      return res.status(404).json({ message: "Business not found" });
    }

    res.status(200).json(business);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Toggle business features
exports.toggleBusinessFeature = async (req, res) => {
  try {
    const { id } = req.params;
    const { feature, enabled } = req.body;

    // For now, we'll store features in a separate collection or extend Business model
    // Placeholder implementation
    res.status(200).json({ message: "Feature updated successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===== EMAIL TEMPLATES =====

// Get all email templates
exports.getEmailTemplates = async (req, res) => {
  try {
    const templates = await EmailTemplate.find().sort({ updatedAt: -1 });

    const transformedTemplates = templates.map(template => ({
      id: template._id.toString(),
      icon: 'mail',
      iconBg: 'bg-blue-50 text-blue-600',
      name: template.name,
      status: template.status === 'active' ? 'Active' : 'Draft',
      subject: template.subject,
      preview: template.body.substring(0, 100) + '...',
      updated: template.updatedAt.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      body: template.body,
    }));

    res.status(200).json(transformedTemplates);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create email template
exports.createEmailTemplate = async (req, res) => {
  try {
    const { name, subject, body, status, category } = req.body;

    const template = new EmailTemplate({
      name,
      subject,
      body,
      status: status || 'draft',
      category: category || 'general',
    });

    await template.save();
    res.status(201).json(template);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update email template
exports.updateEmailTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const template = await EmailTemplate.findByIdAndUpdate(id, updates, { new: true });

    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    res.status(200).json(template);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete email template
exports.deleteEmailTemplate = async (req, res) => {
  try {
    const { id } = req.params;

    const template = await EmailTemplate.findByIdAndDelete(id);

    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    res.status(200).json({ message: "Template deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===== TESTIMONIALS =====

// Get all testimonials
exports.getTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find().sort({ createdAt: -1 });

    const transformedTestimonials = testimonials.map(testimonial => ({
      id: testimonial._id.toString(),
      name: testimonial.name,
      business: testimonial.business,
      category: testimonial.category,
      rating: testimonial.rating,
      goal: testimonial.goal,
      delivered: testimonial.delivered,
      quote: testimonial.quote,
      impact: testimonial.impact,
      status: testimonial.status,
      thumbnail: testimonial.thumbnail,
      avatar: testimonial.avatar,
      edited: testimonial.edited,
    }));

    res.status(200).json(transformedTestimonials);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create testimonial
exports.createTestimonial = async (req, res) => {
  try {
    const testimonial = new Testimonial(req.body);
    await testimonial.save();
    res.status(201).json(testimonial);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update testimonial
exports.updateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const testimonial = await Testimonial.findByIdAndUpdate(id, updates, { new: true });

    if (!testimonial) {
      return res.status(404).json({ message: "Testimonial not found" });
    }

    res.status(200).json(testimonial);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete testimonial
exports.deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;

    const testimonial = await Testimonial.findByIdAndDelete(id);

    if (!testimonial) {
      return res.status(404).json({ message: "Testimonial not found" });
    }

    res.status(200).json({ message: "Testimonial deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===== SETTINGS =====

// Get admin settings
exports.getAdminSettings = async (req, res) => {
  try {
    const settings = await AdminSettings.find();
    const settingsMap = {};

    settings.forEach(setting => {
      settingsMap[setting.key] = setting.value;
    });

    res.status(200).json(settingsMap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update admin settings
exports.updateAdminSettings = async (req, res) => {
  try {
    const updates = req.body;

    for (const [key, value] of Object.entries(updates)) {
      await AdminSettings.findOneAndUpdate(
        { key },
        { value },
        { upsert: true, new: true }
      );
    }

    res.status(200).json({ message: "Settings updated successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ===== EMAIL CAMPAIGN ======

const createEmailLog = async ({ templateId, subject, body, recipients, deliveryMode, scheduledAt, status, results }) => {
  return EmailLog.create({
    templateId,
    subject,
    body,
    recipients,
    recipientCount: recipients.length,
    deliveryMode,
    scheduledAt: scheduledAt || null,
    sentAt: status === 'Sent' ? new Date() : null,
    status,
    results,
  });
};

const scheduleCampaign = async (recipients, subject, body, scheduledAt, logId) => {
  const delay = scheduledAt.getTime() - Date.now();
  setTimeout(async () => {
    try {
      const emailPromises = recipients.map(async (recipient) => {
        const recipientEmail = recipient.email?.trim();
        if (!recipientEmail) {
          return { email: recipientEmail || "unknown", status: "failed", error: "Recipient email is required" };
        }

        let personalizedSubject = subject;
        let personalizedBody = body;
        const recipientName = recipient.name || recipient.email || 'Customer';
        const recipientBusiness = recipient.businessName || recipient.business_name || recipient.companyName || '';

        personalizedSubject = personalizedSubject
          .replace(/\{\{name\}\}/g, recipientName)
          .replace(/\{\{username\}\}/g, recipientName)
          .replace(/\{\{user_name\}\}/g, recipientName)
          .replace(/\{\{business_name\}\}/g, recipientBusiness)
          .replace(/\{\{company_name\}\}/g, recipientBusiness)
          .replace(/\{\{business\}\}/g, recipientBusiness)
          .replace(/\{\{email\}\}/g, recipientEmail);

        personalizedBody = personalizedBody
          .replace(/\{\{name\}\}/g, recipientName)
          .replace(/\{\{username\}\}/g, recipientName)
          .replace(/\{\{user_name\}\}/g, recipientName)
          .replace(/\{\{business_name\}\}/g, recipientBusiness)
          .replace(/\{\{company_name\}\}/g, recipientBusiness)
          .replace(/\{\{business\}\}/g, recipientBusiness)
          .replace(/\{\{email\}\}/g, recipientEmail)
          .replace(/\n/g, "<br>");

        await sendEmail(recipientEmail, personalizedSubject, personalizedBody);
        return { email: recipientEmail, status: "sent" };
      });

      const results = await Promise.all(emailPromises);
      const allSent = results.every((result) => result.status === 'sent');
      await EmailLog.findByIdAndUpdate(logId, {
        status: allSent ? 'Sent' : 'Partial',
        sentAt: new Date(),
        results,
      });
      console.log(`Scheduled email campaign executed for ${recipients.length} recipients.`);
    } catch (err) {
      await EmailLog.findByIdAndUpdate(logId, {
        status: 'Failed',
        sentAt: new Date(),
        results: [{ error: err.message }],
      });
      console.error('Scheduled email campaign failed:', err);
    }
  }, delay);
};

exports.getEmailLogs = async (req, res) => {
  try {
    const logs = await EmailLog.find().sort({ createdAt: -1 }).lean();
    res.status(200).json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.sendEmailCampaign = async (req, res) => {
  try {
    const { templateId, recipients, customSubject, customBody, deliveryMode, scheduledAt } = req.body;

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({ message: "Recipients list is required." });
    }

    let subject, body;

    if (templateId) {
      // Get template
      const template = await EmailTemplate.findById(templateId);
      if (!template) {
        return res.status(404).json({ message: "Email template not found" });
      }
      subject = customSubject || template.subject;
      body = customBody || template.body;
    } else {
      // Use custom subject/body
      if (!customSubject || !customBody) {
        return res.status(400).json({
          message: "Subject and body are required when no template is selected",
        });
      }
      subject = customSubject;
      body = customBody;
    }

    if (deliveryMode === 'schedule') {
      if (!scheduledAt) {
        return res.status(400).json({ message: 'Scheduled date and time are required for scheduled delivery.' });
      }

      const scheduledDate = new Date(scheduledAt);
      if (Number.isNaN(scheduledDate.getTime())) {
        return res.status(400).json({ message: 'Scheduled date and time are invalid.' });
      }
      if (scheduledDate.getTime() <= Date.now()) {
        return res.status(400).json({ message: 'Scheduled date and time must be in the future.' });
      }

      const scheduledLog = await createEmailLog({
        templateId: templateId || null,
        subject,
        body,
        recipients,
        deliveryMode: 'schedule',
        scheduledAt: scheduledDate,
        status: 'Pending',
        results: [],
      });

      scheduleCampaign(recipients, subject, body, scheduledDate, scheduledLog._id);

      return res.status(200).json({
        message: `Email campaign scheduled for ${scheduledDate.toLocaleString()}.`,
        scheduledAt: scheduledDate.toISOString(),
        scheduled: true,
        logId: scheduledLog._id,
      });
    }

    // Send emails to all recipients immediately
    const emailPromises = recipients.map(async (recipient) => {
      try {
        const recipientEmail = recipient.email?.trim();
        if (!recipientEmail) {
          return {
            email: recipientEmail || "unknown",
            status: "failed",
            error: "Recipient email is required",
          };
        }

        let personalizedSubject = subject;
        let personalizedBody = body;
        const recipientName = recipient.name || recipient.email || 'Customer';
        const recipientBusiness = recipient.businessName || recipient.business_name || recipient.companyName || '';

        personalizedSubject = personalizedSubject
          .replace(/\{\{name\}\}/g, recipientName)
          .replace(/\{\{username\}\}/g, recipientName)
          .replace(/\{\{user_name\}\}/g, recipientName)
          .replace(/\{\{business_name\}\}/g, recipientBusiness)
          .replace(/\{\{company_name\}\}/g, recipientBusiness)
          .replace(/\{\{business\}\}/g, recipientBusiness)
          .replace(/\{\{email\}\}/g, recipientEmail);

        personalizedBody = personalizedBody
          .replace(/\{\{name\}\}/g, recipientName)
          .replace(/\{\{username\}\}/g, recipientName)
          .replace(/\{\{user_name\}\}/g, recipientName)
          .replace(/\{\{business_name\}\}/g, recipientBusiness)
          .replace(/\{\{company_name\}\}/g, recipientBusiness)
          .replace(/\{\{business\}\}/g, recipientBusiness)
          .replace(/\{\{email\}\}/g, recipientEmail)
          .replace(/\n/g, "<br>");

        await sendEmail(recipientEmail, personalizedSubject, personalizedBody);

        return { email: recipientEmail, status: "sent" };
      } catch (error) {
        console.error(`Failed to send email to ${recipient.email}:`, error);
        return {
          email: recipient.email,
          status: "failed",
          error: error.message,
        };
      }
    });

    const results = await Promise.all(emailPromises);

    const sentCount = results.filter((r) => r.status === "sent").length;
    const failedCount = results.filter((r) => r.status === "failed").length;
    const status = failedCount === 0 ? 'Sent' : sentCount > 0 ? 'Partial' : 'Failed';

    await createEmailLog({
      templateId: templateId || null,
      subject,
      body,
      recipients,
      deliveryMode: 'now',
      scheduledAt: null,
      status,
      results,
    });

    res.status(200).json({
      message: `Email campaign completed. Sent: ${sentCount}, Failed: ${failedCount}`,
      results,
    });

  } catch (err) {
    console.error("Email campaign error:", err);
    res.status(500).json({ message: err.message });
  }
};