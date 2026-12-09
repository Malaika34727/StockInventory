
const { db } = require('../config/db');

// POST: Add New Product
const addProduct = async (req, res) => {
    try {
        const { name, price, quantity, category } = req.body;

        // Validate required fields
        if (!name || price === undefined || quantity === undefined || !category) {
            return res.status(400).json({
                message: 'Please provide name, price, quantity and category'
            });
        }

        const sql = `
            INSERT INTO products (name, price, quantity, category)
            VALUES (?, ?, ?, ?)
        `;

        const [result] = await db.execute(sql, [
            name,
            price,
            quantity,
            category
        ]);

        // Fetch newly added product
        const [rows] = await db.execute(
            'SELECT * FROM products WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json({
            message: 'Product added successfully',
            product: rows[0]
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
        const [products] = await db.execute(
            'SELECT * FROM products ORDER BY id DESC'
        );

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


// PUT: Update Existing Product
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, price, quantity, category } = req.body;

        if (!name || price === undefined || quantity === undefined || !category) {
            return res.status(400).json({
                message: 'Please provide name, price, quantity and category'
            });
        }

        const sql = `
            UPDATE products
            SET name = ?, price = ?, quantity = ?, category = ?
            WHERE id = ?
        `;

        const [result] = await db.execute(sql, [
            name,
            price,
            quantity,
            category,
            id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        const [rows] = await db.execute(
            'SELECT * FROM products WHERE id = ?',
            [id]
        );

        res.status(200).json({
            message: 'Product updated successfully',
            product: rows[0]
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error updating product',
            error: error.message
        });
    }
};


// DELETE: Delete Existing Product
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        // Get product before deleting
        const [products] = await db.execute(
            'SELECT * FROM products WHERE id = ?',
            [id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        const deletedProduct = products[0];

        await db.execute(
            'DELETE FROM products WHERE id = ?',
            [id]
        );

        res.status(200).json({
            message: 'Product deleted successfully',
            product: deletedProduct
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error deleting product',
            error: error.message
        });
    }
};


// Export Controllers
module.exports = {
    addProduct,
    getAllProducts,
    updateProduct,
    deleteProduct
};
