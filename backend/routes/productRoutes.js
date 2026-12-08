
const express = require('express');
const router = express.Router();

const {
    addProduct,
    getAllProducts,
    updateProduct,
    deleteProduct
} = require('../controllers/productController');

// POST API - Add New Product
router.post('/', addProduct);

// GET API - Get All Products
router.get('/', getAllProducts);

// PUT API - Update Existing Product
router.put('/:id', updateProduct);

// DELETE API - Delete Existing Product
router.delete('/:id', deleteProduct);

module.exports = router;
