const mongoose = require("mongoose");
const activities = require("../models/Log")

const WorkDaySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    openingCash: { type: Number, required: true },
    closingCash: { type: Number },
    endTime: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },

    // === DAILY SUMMARY METRICS ===
    totalStockIns: {
      type: Number,
      default: 0,
    },
    totalSalesCount: {
      type: Number,
      default: 0,
    },
    totalRevenue: {
      type: Number,
      default: 0, // money made from sales
    },
    totalCost: {
      type: Number,
      default: 0, // cost of purchased stock
    },
    profit: {
      type: Number,
      default: 0, // revenue - cost
    },

    // Detailed breakdown
    stockInSummary: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        quantity: Number,
        costPrice: Number,
        totalCost: Number,
      },
    ],

    salesSummary: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        quantitySold: Number,
        salePrice: Number,
        totalRevenue: Number,
      },
    ],

    activities: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "activities",
      },
    ],
  },
  {
    timestamps: true,
  }
);

const WorkDay = mongoose.model("dailywork", WorkDaySchema);

module.exports = WorkDay;
