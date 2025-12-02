// models/StockIn.js
const mongoose = require("mongoose");
const Product = require("./Product");

const stockIn = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: {
      type: String,
      required: true,
    },
    costPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    salePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    currentStock: {
      type: Number,
      required: true,
    },
    minimumStockLevel: {
      type: Number,
      required: true,
      min: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now(),
    },
    notes: {
      type: String,
      required: false,
    },
    status: {
      type: String,
      enum: ["Low", "Medium", "Enough"],
      default: "Low", // default, will be overwritten
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

stockIn.pre("save", async function (next) {
  try {
    const product = await Product.findById(this.productId);
    if (!product) return next(new Error("Product not found"));

    // Determine new stock status
    const minLevel = this.minimumStockLevel;
    const stock = this.currentStock;

    if (stock < minLevel) {
      this.status = "Low";
    } else if (stock >= minLevel && stock < minLevel + minLevel / 2) {
      this.status = "Medium";
    } else {
      this.status = "Enough";
    }

    await product.save();

    next();
  } catch (err) {
    next(err);
  }
});

stockIn.pre(
  "deleteOne",
  { document: true, query: false },
  async function (next) {
    try {
      await mongoose.model("ProductBatch").deleteMany({ stockInId: this._id });
      next();
    } catch (err) {
      next(err);
    }
  }
);

module.exports = mongoose.model("stockIn", stockIn);
