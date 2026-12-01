const mongoose = require("mongoose");

const RegistrationSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: ["Course", "Job", "Internship", "Collaboration", "Project"],
      required: [true, "Application category is required"],
    },
    subcategory: {
      type: String,
      required: [true, "Subcategory selection is required"],
      trim: true,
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

