const mongoose = require("mongoose");

const RegistrationSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      trim: true,
      default: "",
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },
    phone: {
      type: String,
      required: [true, "WhatsApp / phone number is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: ["Course", "Job", "Internship", "Collaboration", "Project"],
      default: "Collaboration",
    },
    subcategory: {
      type: String,
      trim: true,
      default: "",
    },
    experienceLevel: {
      type: String,
      enum: [
        "Student",
        "Fresh Graduate",
        "Beginner",
        "Intermediate",
        "Experienced",
      ],
      default: "Student",
    },
    cityOrUniversity: {
      type: String,
      trim: true,
      default: "",
    },
    message: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["Pending", "Reviewed", "Shortlisted", "Contacted"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  },
);

module.exports =
  mongoose.models.Registration ||
  mongoose.model("Registration", RegistrationSchema);

