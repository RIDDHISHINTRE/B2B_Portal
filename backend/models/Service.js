const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    // Display
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      index: true,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    longDescription: {
      type: String,
      default: "",
      trim: true,
      maxlength: 5000,
    },

    // Pricing / billing
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      default: "INR",
      enum: ["INR", "USD", "EUR", "GBP"],
    },
    billingType: {
      type: String,
      required: true,
      enum: ["recurring", "one_time", "onetime"],
      default: "recurring",
      index: true,
    },
    billingInterval: {
      type: String,
      enum: ["month", "quarter", "year"],
      default: "month",
    },
    billingCycle: {
      type: String,
      enum: ["Monthly", "Quarterly", "Yearly"],
      default: "Monthly",
      index: true,
    },
    intervalCount: {
      type: Number,
      min: 1,
      default: 1,
    },
    duration: {
      type: Number,
      min: 0,
      default: 30,
    },
    offerFreeTrial: {
      type: Boolean,
      default: true,
      index: true,
    },
    trialDays: {
      type: Number,
      min: 0,
      default: 14,
    },
    discount: {
      type: Number,
      min: 0,
      default: 0,
    },
    showPricePublicly: {
      type: Boolean,
      default: true,
      index: true,
    },
    icon: {
      type: String,
      trim: true,
      default: "storefront",
    },
    thumbnailUrl: {
      type: String,
      trim: true,
      default: "",
    },

    // Payment provider references
    stripePriceId: { type: String, default: "", trim: true, index: true },
    razorpayPlanId: { type: String, default: "", trim: true, index: true },

    // Features
    features: {
      type: [String],
      default: [],
      validate: [
        (arr) => Array.isArray(arr) && arr.every((s) => typeof s === "string"),
        "Features must be an array of strings",
      ],
    },

    // Limits
    limits: {
      websites: { type: Number, default: 1, min: 0 },
      websitePages: { type: Number, default: 5, min: 0 },
      socialAccounts: { type: Number, default: 2, min: 0 },
      postsPerMonth: { type: Number, default: 30, min: 0 },
      teamMembers: { type: Number, default: 1, min: 0 },
      storageMb: { type: Number, default: 500, min: 0 },
      aiContentCreditsPerMonth: { type: Number, default: 0, min: 0 },
    },

    // Admin
    category: {
      type: String,
      default: "general",
      trim: true,
      maxlength: 50,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
      index: true,
    },
  },
  { timestamps: true }
);

// Cross-field validation
serviceSchema.pre("validate", function () {
  if (this.billingType === "one_time") {
    this.billingInterval = undefined;
    this.intervalCount = undefined;
  }
});

module.exports = mongoose.model("Service", serviceSchema);