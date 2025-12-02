// routes/analyticsRoutes.js
const express = require("express");
const router = express.Router();
const { getStockMovement, getSalesTrend, getInventoryStatus, getTopProducts } = require("../controllers/analyticsController");
const authMiddleware = require("../middlewares/authMiddleware");

router.get("/stock-movement", authMiddleware, getStockMovement);
router.get("/sales-trend", authMiddleware, getSalesTrend);
router.get("/inventory-status", authMiddleware, getInventoryStatus);
router.get("/top-products", authMiddleware, getTopProducts);

module.exports = router;
