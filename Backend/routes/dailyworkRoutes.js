const express = require("express");
const router = express.Router();
const {
  startWorkDay,
  endWorkDay,
  getActiveWorkDay,
  getAllWorkDays,
} = require("../controllers/Dailywork");

const authMiddleware = require("../middlewares/authMiddleware");

router.use(authMiddleware);

router.post("/start", startWorkDay);
router.post("/:id/end", endWorkDay);
router.get("/active", getActiveWorkDay);
router.get("/", getAllWorkDays);


module.exports = router;
