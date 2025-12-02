const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'StockIn', required: true },
  productName: { type: String, required: true },
  quantity: { type: Number, required: true },
  salePrice: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  customerName: { type: String },
  customerPhone: { type: String },
  notes: { type: String },
  saleDate: { type: Date, default: Date.now },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Sale', saleSchema);
