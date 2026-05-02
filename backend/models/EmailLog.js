const mongoose = require("mongoose");

const EmailLogSchema = new mongoose.Schema(
  {
    templateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EmailTemplate",
      default: null,
    },
    subject: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    recipients: [
      {
        email: { type: String, required: true },
        name: { type: String, required: false },
        businessName: { type: String, required: false },
      },
    ],
    recipientCount: {
      type: Number,
      required: true,
    },
    deliveryMode: {
      type: String,
      enum: ["now", "schedule"],
      default: "now",
    },
    scheduledAt: {
      type: Date,
      default: null,
    },
    sentAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["Sent", "Pending", "Failed", "Partial"],
      default: "Pending",
    },
    results: [
      {
        email: String,
        status: String,
        error: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("EmailLog", EmailLogSchema);
