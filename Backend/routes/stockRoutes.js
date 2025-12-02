const express = require('express');
const router = express.Router();
const {
  getAllStock,
  getStockById,
  createStock,
  updateStock,
  sellProduct,
  deleteStock,
} = require('../controllers/stockController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get("/all", authMiddleware, getAllStock)
router.post("/create", authMiddleware, createStock)
router.get("/all/:id", authMiddleware, getStockById)
router.put("/update/:id", authMiddleware, updateStock)
router.post("/sell", authMiddleware, sellProduct)
router.delete("/delete/:id", authMiddleware, deleteStock)

module.exports = router;
