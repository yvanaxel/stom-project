const Sale = require('../models/Sale');
const StockIn = require("../models/StockIn");
const logActivity = require("../utils/logger"); // your logger function

// Create a new sale
const createSale = async (req, res) => {
  try {
    const { productId, productName, quantity, salePrice, totalAmount, customerName, customerPhone, notes, saleDate } = req.body;

    // Check stock availability
    const stock = await StockIn.findById(productId);
    if (!stock || stock.currentStock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    // Deduct stock
    stock.currentStock -= quantity;
    await stock.save();

    // Save sale
    const sale = await Sale.create({
      productId,
      productName,
      quantity,
      salePrice,
      totalAmount,
      customerName,
      customerPhone,
      notes,
      saleDate,
      user: req.user.id
    });

    // Log the sale
    await logActivity({
      actionType: "SELL",
      entity: "Sale",
      entityId: sale._id,
      description: `Sold ${quantity} units of ${productName} for ${totalAmount} RWF`,
      dataSnapshot: sale,
      user: req.user.id,
    });

    res.status(201).json(sale);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Fetch all sales
const getAllSales = async (req, res) => {
  try {
    const sales = await Sale.find({ user: req.user.id }).lean();
    res.send("Active...")
    res.json(sales);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createSale, getAllSales };
