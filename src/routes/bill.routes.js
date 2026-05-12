const express = require('express');
const authMiddleware = require('../middleware/auth.midldleware');
const billController = require('../controller/bill.controller');

const router = express.Router();

router.use(authMiddleware);

router.get('/prepare/:tenantId', billController.prepareBill);
router.post('/', billController.createBill);
router.get('/home/:homeId', billController.getBillsByHome);
router.get('/tenant/:tenantId', billController.getBillsByTenant);
router.put('/:id', billController.updateBill);

module.exports = router;
