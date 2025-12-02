const express = require("express")
const { getAllActivities, deleteActivity } = require("../controllers/activitiesController")
const authMiddleware = require("../middlewares/authMiddleware")

const router = express.Router()

router.get("/all", authMiddleware, getAllActivities)
router.delete("/delete/:id", authMiddleware, deleteActivity)

module.exports = router