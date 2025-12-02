const Product = require("../models/Product");
const StockIn = require("../models/StockIn");
const logActivity = require("../utils/logger");

const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user.id })
      .populate({
        path: "stockins",
        select: "costPrice salePrice status currentStock", // choose only what you need
        options: {sort: {createdAt: -1}}
      })
      .sort({createdAt: -1});

    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (err) {
    console.error(err);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(500).json({ message: "Server Error" });
  }
};

const createProduct = async (req, res) => {
  try {
    const {
      productName,
      description,
      category,
      sku,
      minimumStockLevel,
      productImage,
    } = req.body;

    // Check if product with the same name exists
    const existingProduct = await Product.findOne({
      productName: { $regex: new RegExp(`^${productName}$`, "i") },
    });

    if (existingProduct) {
      return res
        .status(400)
        .json({ message: "Product with this name already exists" });
    }

    const newProduct = new Product({
      productName,
      description,
      category,
      sku,
      minimumStockLevel: parseFloat(minimumStockLevel),
      productImage,
      user: req.user.id,
    });

    const product = await newProduct.save();

    await logActivity({
      actionType: "CREATE",
      entity: "Product",
      entityId: product._id,
      description: `Created product ${product.productName}`,
      dataSnapshot: product.toObject(),
      user: req.user.id
    });

    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((val) => val.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    res.status(500).json({ message: "Server Error" });
  }
};

const updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const {
      productName,
      description,
      category,
      sku,
      minimumStockLevel,
      productImage,
    } = req.body;

    // Check for duplicate product name (excluding current product)
    if (productName && productName !== product.productName) {
      const existingProduct = await Product.findOne({
        productName: productName.trim(),
        _id: { $ne: product._id }, // exclude the current product
      });

      if (existingProduct) {
        return res.status(400).json({
          message: `Product with name "${productName}" already exists.`,
        });
      }
    }

    // Update product fields
    product.productName = productName || product.productName;
    product.description = description || product.description;
    product.category = category || product.category;
    product.sku = sku || product.sku;
    product.minimumStockLevel = minimumStockLevel
      ? parseInt(minimumStockLevel)
      : product.minimumStockLevel;
    product.productImage = productImage || product.productImage;

    const updatedProduct = await product.save();
    await logActivity({
      actionType: "UPDATED",
      entity: "Product",
      entityId: product._id,
      description: `Updated product ${product.productName}`,
      dataSnapshot: product.toObject(),
      user: req.user.id
    });
    res.json(updatedProduct);
  } catch (err) {
    console.error(err);
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((val) => val.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    if (err.kind === "ObjectId") {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(500).json({ message: "Server Error" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Delete corresponding stock entry
    await StockIn.findOneAndDelete({ product: product._id });

    await product.deleteOne(); // <-- use this instead of remove()

    await logActivity({
      actionType: "DELETE",
      entity: "Product",
      entityId: product._id,
      description: `Deleted product ${product.productName}`,
      dataSnapshot: product.toObject(),
      user: req.user.id
    });

    res.json({ message: "Product removed" });
  } catch (err) {
    console.error(err);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(500).json({ message: "Server Error" });
  }
};

const searchProducts = async (req, res) => {
  try {
    const { q, category } = req.query;

    const query = {};
    if (q) {
      query.$text = { $search: q };
    }

    if (category) {
      query.category = category;
    }

    const products = await Product.find(query)
      .sort({ score: { $meta: "textScore" } })
      .limit(20);

    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
};
