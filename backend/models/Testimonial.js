// backend/models/Testimonial.js
const mongoose = require("mongoose");

const testimonialSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    business: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    category: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    goal: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    delivered: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    quote: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    impact: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    status: {
      type: String,
      enum: ["published", "hidden", "pending"],
      default: "pending",
    },
    thumbnail: {
      type: String,
      trim: true,
    },
    avatar: {
      type: String,
      trim: true,
    },
    edited: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Testimonial", testimonialSchema);