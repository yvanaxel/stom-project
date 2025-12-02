const mongoose = require("mongoose");

const logSchema = new mongoose.Schema({
  actionType: {
    type: String,
    required: true,
  },
  entity: { type: String, required: true }, // e.g., 'Product', 'Client', 'Stock'
  entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
  performedBy: { type: String, default: "You" }, // Add user ID/Name if applicable
  timestamp: { type: Date, default: Date.now },
  description: { type: String },
  dataSnapshot: { type: Object }, // What data was involved
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
});

module.exports = mongoose.model("activities", logSchema);
