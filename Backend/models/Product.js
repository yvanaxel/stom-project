const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    productImage: {
      type: String,
      default: "",
    },
    dateBought: {
      type: Date,
      default: Date.now,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
  }
);

// Add a text index for search
productSchema.index({ productName: "text", category: "text" });
productSchema.virtual("stockins", {
  ref: "stockIn",
  localField: "_id",
  foreignField: "productId",
});

productSchema.virtual("batches", {
  ref: "ProductBatch",
  localField: "_id",
  foreignField: "productId",
});

productSchema.set("toObject", { virtuals: true });
productSchema.set("toJSON", { virtuals: true });

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
