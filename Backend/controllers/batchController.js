const Batch = require("../models/ProductBatch");
const Product = require("../models/Product");
const StockIn = require("../models/StockIn");
const User = require("../models/User");
const logActivity = require("../utils/logger");

// Get all batches or filter by product
const getBatches = async (req, res) => {
  //   try {
  //     const batches = await Batch.find().sort({ createdAt: -1 });
  //     return res.status(200).json(batches);
  //   } catch (err) {
  //     console.error(err);
  //     return res.status(500).json({ message: 'Error fetching all batches' });
  //   }
};

const getBatchesByProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const batches = await Batch.find({ productId }).sort({ createdAt: -1 });
    return res.status(200).json(batches);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error fetching product batches" });
  }
};

// Update a batch (e.g., change quantity or prices)
const updateBatch = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const batch = await Batch.findByIdAndUpdate(id, updates, { new: true });
    if (!batch) return res.status(404).json({ message: "Batch not found" });

    return res.status(200).json(batch);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error updating batch" });
  }
};

// Delete a batch (optional)
const deleteBatch = async (req, res) => {
  try {
    const { batchId } = req.params;

    const batch = await Batch.findById(batchId);
    if (!batch) return res.status(404).json({ message: "Batch not found" });

    const product = await StockIn.findOne({ productId: batch.productId });
    console.log("Product is: ", product);
    if (!product)
      return res
        .status(404)
        .json({ message: "Associated stock entry not found" });

    // Adjust stock by removing quantityAdded by the batch
    product.currentStock = Math.max(
      product.currentStock - batch.quantityAdded,
      0
    ); // prevent negative stock
    product.costPrice = Math.max(product.costPrice - batch.costPrice, 0);
    product.salePrice = Math.max(product.salePrice - batch.salePrice, 0);
    product.notes = product.notes;
    await product.save();

    // Now delete the batch
    await Batch.findByIdAndDelete(batchId);

    // Optional: Log the activity
    // await logActivity({
    //   actionType: "DELETED",
    //   entity: "Batch",
    //   entityId: batch._id,
    //   description: `Deleted batch from ${product.productName} and adjusted stock`,
    //   dataSnapshot: batch.toObject(),
    //   user: req.user.id
    // });

    return res
      .status(200)
      .json({ message: "Batch deleted and stock adjusted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error deleting batch" });
  }
};

const mergeBatches = async (req, res) => {
  const session = await Batch.startSession();
  session.startTransaction();

  try {
    const {
      sourceBatchIds,
      productId,
      costPrice,
      salePrice,
      minimumStockLevel,
      notes,
    } = req.body;

    console.log(
      `Batch IDS: ${sourceBatchIds},\n productId: ${productId}, \n costPrice: ${costPrice}, \n salePrice: ${salePrice}, \n minimumStockLevel: ${minimumStockLevel}, \n notes: ${notes}`
    );

    if (!Array.isArray(sourceBatchIds) || sourceBatchIds.length < 2) {
      return res
        .status(400)
        .json({ message: "Select at least two batches to merge." });
    }

    // Fetch batches to merge
    const batches = await Batch.find({ _id: { $in: sourceBatchIds } });

    if (batches.length !== sourceBatchIds.length) {
      return res
        .status(404)
        .json({ message: "Some selected batches were not found." });
    }

    // 🧮 Compute currentStock from the selected batches
    const currentStock = batches.reduce(
      (total, batch) => total + (batch.currentStock || 0),
      0
    );

    // Delete the source batches
    await Batch.deleteMany({ _id: { $in: sourceBatchIds } }, { session });
    const mergedFrom = sourceBatchIds
    // Create new merged batch
    const newBatch = new Batch({
      stockInId: mergedFrom,
      productId,
      costPrice,
      salePrice,
      minimumStockLevel,
      quantityAdded: currentStock,
      notes,
      mergedFrom: sourceBatchIds,
      user: req.user.id,
      createdAt: new Date(),
    });

    await newBatch.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      message: "Merged successfully",
      newBatch,
    });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    console.error("Merge failed", err);
    return res
      .status(500)
      .json({ message: "Merge failed", error: err.message });
  }
};

module.exports = {
  getBatches,
  getBatchesByProduct,
  updateBatch,
  deleteBatch,
  mergeBatches,
};
