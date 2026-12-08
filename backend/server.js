
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Database Connection
const connectDB = require('./config/db');

// Product Routes
const productRoutes = require('./routes/productRoutes');

// Express App
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/products', productRoutes);

// Test Route
app.get('/', (req, res) => {
    res.send('Stock Inventory API is running!');
});

// Server Configuration
const PORT = process.env.PORT || 5000;

// Connect Database and Start Server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
});
