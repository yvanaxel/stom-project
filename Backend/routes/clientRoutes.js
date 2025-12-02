const express = require("express")
const {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
  getClientStats
} = require('../controllers/clientController.js');
const authMiddleware = require("../middlewares/authMiddleware.js");

const router = express.Router();

router.get("/all", authMiddleware, getClients)
router.post("/create", authMiddleware, createClient)
router.get("/stats", authMiddleware, getClientStats)
router.get("/all/:id", authMiddleware, getClientById)
router.put("/update/:id", authMiddleware, updateClient)
router.delete("/delete/:id", authMiddleware, deleteClient)

module.exports = router