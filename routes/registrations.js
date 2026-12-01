const express = require("express");
const mongoose = require("mongoose");
const Registration = require("../models/Registration");
const { isAdminAuthorized } = require("../middleware/adminAuth");

const router = express.Router();

const VALID_CATEGORIES = [
  "Course",
  "Job",
  "Internship",
  "Collaboration",
  "Project",
];
const VALID_EXPERIENCE = [
  "Student",
  "Fresh Graduate",
  "Beginner",
  "Intermediate",
  "Experienced",
];
const VALID_STATUSES = ["Pending", "Reviewed", "Shortlisted", "Contacted"];

// GET /api/registrations (Admin)
router.get("/", async (req, res) => {
  try {
    if (!isAdminAuthorized(req)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const category = req.query.category?.trim() || "";
    const subcategory = req.query.subcategory?.trim() || "";
    const status = req.query.status?.trim() || "";
    const search = req.query.search?.trim() || "";

    const query = {};
    if (category && VALID_CATEGORIES.includes(category)) {
      query.category = category;
    }
    if (subcategory) {
      query.subcategory = subcategory;
    }
    if (status && VALID_STATUSES.includes(status)) {
      query.status = status;
    }
    if (search) {
      const regex = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );
      query.$or = [
        { fullName: regex },
        { email: regex },
        { phone: regex },
        { subcategory: regex },
        { cityOrUniversity: regex },
      ];
    }

    const [
      registrations,
      totalAll,
      courseCount,
      jobCount,
      internshipCount,
      collaborationCount,
      projectCount,
    ] = await Promise.all([
      Registration.find(query).sort({ createdAt: -1 }).lean(),
      Registration.countDocuments(),
      Registration.countDocuments({ category: "Course" }),
      Registration.countDocuments({ category: "Job" }),
      Registration.countDocuments({ category: "Internship" }),
      Registration.countDocuments({ category: "Collaboration" }),
      Registration.countDocuments({ category: "Project" }),
    ]);

    return res.json({
      registrations,
      stats: {
        total: totalAll,
        course: courseCount,
        job: jobCount,
        internship: internshipCount,
        collaboration: collaborationCount,
        project: projectCount,
      },
    });
  } catch (error) {
    console.error("GET /api/registrations error:", error);
    return res.status(500).json({ error: "Failed to fetch registrations." });
  }
});

// POST /api/registrations (Public)
router.post("/", async (req, res) => {
  try {
    const fullName = req.body?.fullName?.trim() || "";
    const email = req.body?.email?.trim().toLowerCase() || "";
    const phone = req.body?.phone?.trim() || "";
    const category = req.body?.category?.trim() || "";
    const subcategory = req.body?.subcategory?.trim() || "";
    const experienceLevel = req.body?.experienceLevel?.trim() || "Student";
    const cityOrUniversity = req.body?.cityOrUniversity?.trim() || "";
    const message = req.body?.message?.trim() || "";

    if (!fullName || !email || !phone || !category || !subcategory) {
      return res
        .status(400)
        .json({ error: "Please fill in all required fields." });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res
        .status(400)
        .json({ error: "Please enter a valid email address." });
    }

    if (!VALID_CATEGORIES.includes(category)) {
      return res
        .status(400)
        .json({ error: "Invalid application category selected." });
    }

    const safeExperience = VALID_EXPERIENCE.includes(experienceLevel)
      ? experienceLevel
      : "Student";

    const registration = await Registration.create({
      fullName,
      email,
      phone,
      category,
      subcategory,
      experienceLevel: safeExperience,
      cityOrUniversity,
      message,
    });

    return res.status(201).json({
      success: true,
      registration: {
        id: registration._id,
        fullName: registration.fullName,
        category: registration.category,
        subcategory: registration.subcategory,
      },
    });
  } catch (error) {
    console.error("POST /api/registrations error:", error);
    return res
      .status(500)
      .json({ error: "Could not submit registration. Please try again." });
  }
});

// PATCH /api/registrations/:id (Admin)
router.patch("/:id", async (req, res) => {
  try {
    if (!isAdminAuthorized(req)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const status = req.body?.status?.trim() || "";
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const updated = await Registration.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    ).lean();

    if (!updated) {
      return res.status(404).json({ error: "Not found" });
    }

    return res.json({ registration: updated });
  } catch (error) {
    console.error("PATCH /api/registrations/:id error:", error);
    return res.status(500).json({ error: "Failed to update registration." });
  }
});

// DELETE /api/registrations/:id (Admin)
router.delete("/:id", async (req, res) => {
  try {
    if (!isAdminAuthorized(req)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const deleted = await Registration.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ error: "Not found" });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/registrations/:id error:", error);
    return res.status(500).json({ error: "Failed to delete registration." });
  }
});

module.exports = router;

