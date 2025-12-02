const mongoose = require("mongoose");

const ClientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  phone: {
    type: String,
    required: true,
  },
  address: String,
  company: String,
  totalOrders: {
    type: Number,
    default: 0,
  },
  totalSpent: {
    type: Number,
    default: 0,
  },
  lastOrder: Date,
  loyaltyPoints: {
    type: Number,
    default: 0,
  },
  loyaltyTier: {
    type: String,
    enum: ["bronze", "silver", "gold", "platinum"],
    default: "bronze",
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Calculate loyalty tier before saving
ClientSchema.pre("save", function (next) {
  if (this.isModified("loyaltyPoints")) {
    if (this.loyaltyPoints >= 2000) this.loyaltyTier = "platinum";
    else if (this.loyaltyPoints >= 1000) this.loyaltyTier = "gold";
    else if (this.loyaltyPoints >= 500) this.loyaltyTier = "silver";
    else this.loyaltyTier = "bronze";
  }
  next();
});

module.exports = mongoose.model("Client", ClientSchema);
