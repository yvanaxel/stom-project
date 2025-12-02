// controllers/stockController.js
const StockIn = require("../models/StockIn");
const Product = require("../models/Product");
const ProductBatch = require("../models/ProductBatch");
const logActivity = require("../utils/logger");

// @desc    Get all stock entries
// @route   GET /api/stock
// @access  Private

const getAllStock = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user.id }).lean();
    const stocks = await StockIn.find({ user: req.user.id })
      .populate("productId") // assuming productId is ref to Product model
      .lean();

    const result = products.map((product) => {
      const stockins = stocks.filter(
        (s) =>
          s.productId && s.productId._id.toString() === product._id.toString()
      );
      return {
        ...product,
        stockins,
      };
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

const createStock = async (req, res) => {
  try {
    const {
      productName,
      costPrice,
      salePrice,
      currentStock,
      minimumStockLevel,
      notes,
    } = req.body;

    //Find product in Product collection
    const product = await Product.findOne({ productName });
    if (!product) {
      return res
        .status(404)
        .json({ message: "Product not found. Please create product first." });
    }

    const existingStockIn = await StockIn.findOne({ productId: product._id });

    if (!existingStockIn) {
      // No existing stock-in, create new
      const newStockIn = new StockIn({
        productId: product._id,
        productName,
        costPrice,
        salePrice,
        currentStock,
        minimumStockLevel: minimumStockLevel
          ? parseInt(minimumStockLevel, 10)
          : 0,
        notes,
        user: req.user.id,
      });

      await newStockIn.save();

      const newBatch = new ProductBatch({
        stockInId: newStockIn._id, // use newStockIn instead of existingStockIn
        productId: product._id,
        costPrice: parseFloat(costPrice),
        salePrice: parseFloat(salePrice),
        quantityAdded: parseInt(currentStock, 10),
        notes,
        user: req.user.id,
      });

      await newBatch.save();

      return res.status(201).json({
        message: "New stock-in record created successfully.",
        stockIn: newStockIn,
      });
    } else {
      console.log("Existing id is: ", existingStockIn._id);
      //StockIn exists, create a new batch for this product

      const newBatch = new ProductBatch({
        stockInId: existingStockIn._id,
        productId: product._id,
        costPrice: parseFloat(costPrice),
        salePrice: parseFloat(salePrice),
        quantityAdded: parseInt(currentStock, 10),
        notes,
        user: req.user.id,
      });

      await newBatch.save();

      // Update the stockIn's current stock and prices if you want
      existingStockIn.currentStock += parseInt(currentStock, 10);
      existingStockIn.costPrice = parseFloat(costPrice); // or apply weighted average if you want
      existingStockIn.salePrice = parseFloat(salePrice);
      existingStockIn.minimumStockLevel = existingStockIn.minimumStockLevel;

      await existingStockIn.save();

      return res.status(201).json({
        message: "New batch added to existing stock-in successfully.",
        batch: newBatch,
        updatedStockIn: existingStockIn,
      });
    }
  } catch (err) {
    console.error("Stock creation error:", err);
    return res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Get stock entry by ID
// @route   GET /api/stock/:id
// @access  Private
const getStockById = async (req, res) => {
  try {
    const stock = await StockIn.findById(req.params.id).populate(
      "product",
      "totalPrice minimumStockLevel"
    );
    if (!stock) {
      return res.status(404).json({ message: "Stock entry not found" });
    }
    res.json(stock);
  } catch (err) {
    console.error(err);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ message: "Stock entry not found" });
    }
    res.status(500).json({ message: "Server Error" });
  }
};

const updateStock = async (req, res) => {
  try {
    const stock = await StockIn.findById(req.params.id);
    if (!stock) {
      return res.status(404).json({ message: "Stock entry not found" });
    }

    const { product, currentStock, minimumStockLevel, notes } = req.body;

    let productDoc;

    // If product is being updated
    if (product) {
      productDoc = await Product.findById(product);
      if (!productDoc) {
        return res.status(400).json({ message: "Invalid product reference" });
      }
      stock.product = product; // Fix: you used productId but passed product
    }

    // Always update currentStock and minimumStockLevel if provided
    if (currentStock !== undefined) {
      stock.currentStock = parseInt(currentStock, 10);

      // Also update the product's stock to match
      await Product.findByIdAndUpdate(stock.product, {
        stock: parseInt(currentStock, 10),
      });
    }

    if (minimumStockLevel !== undefined) {
      stock.minimumStockLevel = minimumStockLevel;
    }

    if (notes !== undefined) {
      stock.notes = notes;
    }

    const updatedStock = await stock.save();

    await logActivity({
      actionType: "UPDATE",
      entity: "Stock",
      entityId: stock._id,
      description: `Updated stock for product ID ${stock.productId}`,
      dataSnapshot: stock.toObject(),
      user: req.user.id,
    });

    res.json(updatedStock);
  } catch (err) {
    console.error(err);
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((v) => v.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    if (err.kind === "ObjectId") {
      return res.status(404).json({ message: "Invalid stock ID" });
    }
    res.status(500).json({ message: "Server Error" });
  }
};

//Selling controller
const sellProduct = async (req, res) => {
  try {
    const { productId, batchId, quantity, salePrice } = req.body;
    console.log("Available sent:",quantity)

    // Validate input
    if (!productId || !batchId || !quantity || quantity <= 0) {
      return res.status(400).json({ message: "Invalid input data" });
    }

    // Find the batch (not the product)
    const batch = await Batch.findById(batchId);
    if (!batch) {
      return res.status(404).json({ message: "Batch not found" });
    }

    // Check if the batch belongs to the product
    if (batch.product.toString() !== productId) {
      return res.status(400).json({ message: "Batch does not belong to this product" });
    }

    // Check if enough stock is available in THIS batch
    if (batch.currentStock < quantity) {
      return res.status(400).json({
        message: `Insufficient stock in this batch. Only ${batch.currentStock} items available`,
      });
    }

    // Update batch stock
    batch.currentStock -= quantity;
    await batch.save();

    // Also update the product's total stock if needed
    const product = await Product.findById(productId);
    if (product) {
      // Recalculate total stock from all batches
      const batches = await Batch.find({ product: productId });
      product.stock = batches.reduce((total, b) => total + b.currentStock, 0);
      await product.save();
    }

    // Create a sales record
    const sale = new Sale({
      product: productId,
      batch: batchId,
      quantity,
      salePrice: salePrice || batch.salePrice,
      totalAmount: (salePrice || batch.salePrice) * quantity,
    });
    await sale.save();

    await logActivity({
      actionType: "SOLD",
      entity: "Product",
      entityId: productId,
      description: `Sold ${quantity} items of ${product.productName} from batch ${batchId.slice(-6)}`,
      dataSnapshot: { productId, batchId, quantity, salePrice },
    });

    res.status(200).json({
      message: "Sale completed successfully",
      remainingStock: batch.currentStock,
      sale,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Delete a stock entry
// @route   DELETE /api/stock/:id
// @access  Private
const deleteStock = async (req, res) => {
  try {
    const stock = await StockIn.findById(req.params.id);
    if (!stock) {
      return res.status(404).json({ message: "Stock entry not found" });
    }

    // Optionally fetch batches for logging
    const relatedBatches = await ProductBatch.find({ stockInId: stock._id });

    // Delete all related batches (just in case middleware is bypassed)
    await ProductBatch.deleteMany({ stockInId: stock._id });

    // Delete the stock entry itself (this triggers pre 'deleteOne' if set)
    await stock.deleteOne();

    // Log the deletion activity
    await logActivity({
      actionType: "DELETE",
      entity: "StockIn",
      entityId: stock._id,
      description: `Deleted stock entry (${stock.productName}) with ${relatedBatches.length} related batch(es).`,
      dataSnapshot: {
        stock,
        batches: relatedBatches,
      },
      user: req.user.id,
    });

    return res.status(200).json({
      message: "Stock entry and all related batches deleted successfully",
    });
  } catch (err) {
    console.error("Error deleting stock:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
module.exports = {
  getAllStock,
  getStockById,
  createStock,
  updateStock,
  sellProduct,
  deleteStock,
};
