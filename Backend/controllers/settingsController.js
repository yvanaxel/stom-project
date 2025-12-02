const Settings = require("../models/SettingSchema");

// GET: Get current user's settings
const getSettings = async (req, res) => {
  try {
    const settings = await Settings.findOne({ userId: req.user.id });
    if (!settings) return res.status(404).json({ message: "Settings not found" });

    res.status(200).json(settings);
  } catch (err) {
    console.error("Get Settings Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// POST or PUT: Create or update user settings
const saveSettings = async (req, res) => {
  try {
    const data = req.body;
    const existing = await Settings.findOne({ userId: req.user.id });

    if (existing) {
      // Update existing settings
      const updated = await Settings.findOneAndUpdate(
        { userId: req.user.id },
        { ...data, lastUpdated: new Date() },
        { new: true }
      );
      return res.status(200).json(updated);
    }

    // Create new settings
    const newSettings = new Settings({
      userId: req.user.id,
      ...data,
    });
    await newSettings.save();
    res.status(201).json(newSettings);
  } catch (err) {
    console.error("Save Settings Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH: Partial update (e.g. working hours only)
const updateSection = async (req, res) => {
  try {
    const section = req.body.section; // e.g., "workingHours", "notifications"
    const values = req.body.values;

    if (!section || !values)
      return res.status(400).json({ message: "Section and values are required" });

    const updated = await Settings.findOneAndUpdate(
      { userId: req.user.id },
      { [section]: values, lastUpdated: new Date() },
      { new: true }
    );

    res.status(200).json(updated);
  } catch (err) {
    console.error("Update Section Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE: Delete user settings (optional/admin)
const deleteSettings = async (req, res) => {
  try {
    await Settings.findOneAndDelete({ userId: req.user.id });
    res.status(200).json({ message: "Settings deleted" });
  } catch (err) {
    console.error("Delete Settings Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {getSettings, saveSettings, updateSection, deleteSettings}