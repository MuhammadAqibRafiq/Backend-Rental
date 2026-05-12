const express = require('express');
const authMiddleware = require('../middleware/auth.midldleware');
const tenantController = require('../controller/tenant.controller');

const router = express.Router();

router.use(authMiddleware);

router.post('/', tenantController.createTenant);
router.get('/home/:homeId', tenantController.getTenantsByHome);
router.put('/:id', tenantController.updateTenant);
router.delete('/:id', tenantController.deleteTenant);

module.exports = router;
