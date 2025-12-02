const express = require("express")

const router = express.Router()

const { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct, searchProducts } = require("../controllers/productController")
const authMiddleware = require("../middlewares/authMiddleware")

router.get("/all", authMiddleware, getAllProducts)
router.get("/all/:id", authMiddleware, getProductById)
router.get("/search", authMiddleware, searchProducts)
router.post("/create", authMiddleware, createProduct)
router.put("/update/:id", authMiddleware, updateProduct)
router.delete("/delete/:id", authMiddleware, deleteProduct)

module.exports = router;