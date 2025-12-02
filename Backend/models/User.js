const mongoose = require("mongoose");
const crypto = require("crypto")

const User = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, requried: true },
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: {type: Number, required: true},
  businesses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Business" }],
  resetPasswordToken: String,
  resetPasswordExpires: Date,
});

User.methods.generateResetToken = function () {
  const token = crypto.randomBytes(32).toString("hex");
  this.resetPasswordToken = token;
  this.resetPasswordExpires = Date.now() + 3600000; // 1 hour
  return token;
};

module.exports = mongoose.model("User", User);
