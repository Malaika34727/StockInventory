
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// MySQL Database Connection
const { connectDB } = require('./config/db');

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
    res.send('Stock Inventory API is running with MySQL!');
});

// Server Configuration
const PORT = process.env.PORT || 5000;

// Connect Database and Start Server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();
