
const express = require('express');
const router = express.Router();

const {
    addProduct,
    getAllProducts
} = require('../controllers/productController');

// POST API
router.post('/', addProduct);

// GET API
router.get('/', getAllProducts);

module.exports = router;
