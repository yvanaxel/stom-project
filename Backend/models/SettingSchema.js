const mongoose = require("mongoose")

const SettingsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  workingHours: {
    start: { type: String, default: "08:00" },
    end: { type: String, default: "17:00" },
    days: { type: [String], default: ["Mon", "Tue", "Wed", "Thu", "Fri"] }
  },
  accountInfo: {
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    password: String, // Note: In production, passwords should be hashed
    businessName: String,
    profileImage: String
  },
  notifications: {
    lowStock: { type: Boolean, default: true },
    inventoryThreshold: { type: Boolean, default: true },
    newOrder: { type: Boolean, default: true },
    deliveryUpdates: { type: Boolean, default: true },
    weeklyReport: { type: Boolean, default: true },
    emailNotifications: { type: Boolean, default: true },
    pushNotifications: { type: Boolean, default: true }
  },
  systemSettings: {
    currency: { type: String, enum: ["RWF", "USD", "GBP", "JPY"], default: "RWF" },
    autoBackup: { type: Boolean, default: true },
    backupFrequency: { type: String, enum: ["daily", "weekly", "monthly"], default: "weekly" },
    theme: { type: String, enum: ["dark", "light", "system"], default: "dark" },
    inventoryThreshold: { type: Number, default: 10 }
  },
  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Settings", SettingsSchema);