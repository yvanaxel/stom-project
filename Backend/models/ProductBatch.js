const mongoose = require("mongoose");

const productBatchSchema = new mongoose.Schema({
  stockInId: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "stockIn",
    required: false,
  }],
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  costPrice: { type: Number, required: true },
  salePrice: { type: Number, required: true },
  quantityAdded: { type: Number, required: true },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
});

module.exports = mongoose.model("ProductBatch", productBatchSchema);
