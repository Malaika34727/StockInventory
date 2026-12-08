
const Product = require('../models/Product');

// POST: Add New Product
const addProduct = async (req, res) => {
    try {
        const { name, price, quantity, category } = req.body;

        const newProduct = new Product({
            name,
            price,
            quantity,
            category
        });

        const savedProduct = await newProduct.save();

        res.status(201).json({
            message: 'Product added successfully',
            product: savedProduct
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error adding product',
            error: error.message
        });
    }
};

// GET: Get All Products
const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json({
            message: 'Products fetched successfully',
            totalProducts: products.length,
            products: products
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error fetching products',
            error: error.message
        });
    }
};

// Export Controllers
module.exports = {
    addProduct,
    getAllProducts
};
