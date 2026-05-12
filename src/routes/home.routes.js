const express = require('express');
const authMiddleware = require('../middleware/auth.midldleware');
const homeController = require('../controller/home.controller');

const router = express.Router();

router.use(authMiddleware);

router.post('/', homeController.createHome);
router.get('/', homeController.getMyHomes);
router.get('/:id', homeController.getHome);
router.put('/:id', homeController.updateHome);
router.delete('/:id', homeController.deleteHome);

module.exports = router;
