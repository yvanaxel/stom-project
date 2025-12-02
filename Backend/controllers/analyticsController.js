// controllers/analyticsController.js
const mongoose = require("mongoose");
const ProductBatch = require("../models/ProductBatch");
const Sale = require("../models/Sale");
const Product = require("../models/Product");
const StockIn = require("../models/StockIn");

const getStockMovement = async (req, res) => {
  try {
    const now = new Date();
    const months = [];
    const incoming = [];
    const outgoing = [];

    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

      months.push(start.toLocaleString("default", { month: "short" }));

      // Incoming stock
      const incomingQty = await ProductBatch.aggregate([
        {
          $match: {
            user: new mongoose.Types.ObjectId(req.user.id),
            createdAt: { $gte: start, $lte: end },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$quantityAdded" },
          },
        },
      ]);

      incoming.push(incomingQty[0]?.total || 0);

      // Outgoing stock
      const outgoingQty = await Sale.aggregate([
        {
          $match: {
            user: new mongoose.Types.ObjectId(req.user.id),
            createdAt: { $gte: start, $lte: end },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$quantity" },
          },
        },
      ]);

      outgoing.push(outgoingQty[0]?.total || 0);
    }

    res.json({ 
      success: true,
      labels: months, 
      incoming, 
      outgoing 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

const getSalesTrend = async (req, res) => {
  try {
    const { period = "daily" } = req.query;

    let groupBy;
    let matchCondition = { 
      user: new mongoose.Types.ObjectId(req.user.id) 
    };

    // Set date range based on period
    const now = new Date();
    let startDate;
    
    if (period === "daily") {
      startDate = new Date(now.setDate(now.getDate() - 7));
      groupBy = { 
        $dateToString: { format: "%Y-%m-%d", date: "$saleDate" } 
      };
    } else if (period === "weekly") {
      startDate = new Date(now.setDate(now.getDate() - 30));
      groupBy = { 
        $week: "$saleDate" 
      };
    } else {
      startDate = new Date(now.setMonth(now.getMonth() - 6));
      groupBy = { 
        $dateToString: { format: "%Y-%m", date: "$saleDate" } 
      };
    }

    matchCondition.saleDate = { $gte: startDate };

    const sales = await Sale.aggregate([
      {
        $match: matchCondition,
      },
      {
        $group: {
          _id: groupBy,
          totalRevenue: { $sum: "$totalAmount" },
          count: { $sum: 1 }
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      salesTrend: sales
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ 
      success: false,
      message: "Failed to fetch sales trend" 
    });
  }
};

const getInventoryStatus = async (req, res) => {
  try {
    const products = await Product.find({ 
      user: req.user.id 
    });

    // Group by category
    const categoryMap = {};
    
    products.forEach((p) => {
      const category = p.category || "Uncategorized";
      if (!categoryMap[category]) {
        categoryMap[category] = {
          category: category,
          current: 0,
          lowStock: 0
        };
      }
      categoryMap[category].current += p.stock || 0;
      categoryMap[category].lowStock += p.minimumStock || 0;
    });

    const result = Object.values(categoryMap);

    res.json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error("Error fetching inventory status:", err);
    res.status(500).json({ 
      success: false,
      error: "Failed to fetch inventory status" 
    });
  }
};

const getTopProducts = async (req, res) => {
  try {
    const salesAgg = await Sale.aggregate([
      {
        $match: { 
          user: new mongoose.Types.ObjectId(req.user.id) 
        }
      },
      {
        $group: {
          _id: "$product",
          totalSales: { $sum: "$quantity" },
          totalRevenue: { $sum: { $multiply: ["$quantity", "$price"] } },
        },
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 5 },
    ]);

    const withNames = await Promise.all(
      salesAgg.map(async (s) => {
        const prod = await Product.findById(s._id);
        return {
          name: prod ? prod.name : "Unknown",
          sales: s.totalSales,
          revenue: s.totalRevenue,
        };
      })
    );

    res.json({
      success: true,
      data: withNames
    });
  } catch (err) {
    console.error("Error fetching top products:", err);
    res.status(500).json({ 
      success: false,
      error: "Failed to fetch top products" 
    });
  }
};

module.exports = { 
  getStockMovement, 
  getSalesTrend, 
  getInventoryStatus, 
  getTopProducts 
};