const express = require('express');
const {
  getBatches,
  getBatchesByProduct,
  updateBatch,
  deleteBatch,
  mergeBatches
} = require('../controllers/batchController.js');
const authMiddleware = require('../middlewares/authMiddleware.js')

const router = express.Router();
router.use(authMiddleware)

router.get('/:id', getBatches);
router.get("/product/:productId", getBatchesByProduct);
router.put('/:id', updateBatch);
router.delete('/product/:batchId', deleteBatch);
router.post("/merge", mergeBatches)

module.exports = router;
