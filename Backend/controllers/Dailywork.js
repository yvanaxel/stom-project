const WorkDay = require("../models/WorkDay");
const User = require("../models/User");
const Settings = require("../models/SettingSchema");
const logActivity = require("../utils/logger");
function combineDateAndTime(date, timeStr) {
  const [hours, minutes] = timeStr.split(":").map(Number);
  const combined = new Date(date);
  combined.setHours(hours, minutes, 0, 0);
  return combined;
}
// Start a new work day
const startWorkDay = async (req, res) => {
  try {
    const { openingCash, notes } = req.body;

    // Check if a workday is already active for this user
    const existing = await WorkDay.findOne({
      userId: req.user.id,
      isActive: true,
    });

    const user = await User.findOne({ _id: req.user.id });

    if (existing) {
      return res.status(400).json({ message: "Workday already active" });
    }

    // Fetch the configured settings (working hours)
    const settings = await Settings.findOne({});
    if (!settings) {
      return res.status(500).json({ message: "Settings not configured" });
    }

    // Combine today's date with configured start time string from settings
    const configuredStartTime = combineDateAndTime(
      new Date(),
      settings.workingHours.start
    ); // e.g. "08:00"

    // Create a new workday record
    const workDay = new WorkDay({
      userId: req.user.id,
      startTime: new Date(), // actual start time (user clicked now)
      configuredStartTime, // scheduled start time from settings
      openingCash,
      notes,
      isActive: true,
    });

    await workDay.save();
    await logActivity({
      actionType: "Started Working day",
      entity: "Daily Work",
      entityId: workDay._id,
      performedBy: user.firstName + " " + user.lastName,
      description: `Started work day at ${workDay.startTime}`,
      dataSnapshot: workDay.toObject(),
      user: req.user.id,
    });
    res.status(201).json(workDay);
  } catch (err) {
    console.error("Start Work Day Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// End the current work day
const endWorkDay = async (req, res) => {
  try {
    const { closingCash, notes } = req.body;

    // Find active workday for user
    const workDay = await WorkDay.findOne({
      userId: req.user.id,
      isActive: true,
    });

    if (!workDay) return res.status(404).json({ message: "No active workday" });

    // Fetch settings to get configured end time
    const settings = await Settings.findOne({});
    if (!settings) {
      return res.status(500).json({ message: "Settings not configured" });
    }

    const configuredEndTime = combineDateAndTime(
      new Date(),
      settings.workingHours.end
    );

    const autoEndTime = new Date().getHours("12")

    // Update workday with actual end time and configured end time
    workDay.endTime = new Date(); // actual end time (user clicked now)
    workDay.configuredEndTime = configuredEndTime; // scheduled end time from settings
    workDay.closingCash = closingCash;
    workDay.notes = notes || workDay.notes;
    workDay.isActive = false;

    await workDay.save();
    res.status(200).json(workDay);
  } catch (err) {
    console.error("End Work Day Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get current active work day
const getActiveWorkDay = async (req, res) => {
  try {
    const active = await WorkDay.findOne({
      userId: req.user.id,
      isActive: true,
    })
      .populate("activities")
      .populate("stockInSummary.productId")
      .populate("salesSummary.productId");

    if (!active) {
      return res.status(404).json({ message: "No active work day found" });
    }

    res.status(200).json(active);
  } catch (err) {
    console.error("Get Active Work Day Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all work days for the user
const getAllWorkDays = async (req, res) => {
  try {
    const workDays = await WorkDay.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json(workDays);
  } catch (err) {
    console.error("Get All Work Days Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  startWorkDay,
  endWorkDay,
  getActiveWorkDay,
  getAllWorkDays,
};
