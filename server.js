const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Data path
const productsFilePath = path.join(__dirname, 'data', 'products.json');

// API Routes
app.get('/api/products', (req, res) => {
    fs.readFile(productsFilePath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to load products' });
        }
        res.json(JSON.parse(data));
    });
});

app.get('/api/products/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    fs.readFile(productsFilePath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to load products' });
        }
        const products = JSON.parse(data);
        const product = products.find(p => p.id === productId);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(product);
    });
});

app.post('/api/orders', (req, res) => {
    const orderData = req.body;
    console.log('--- NEW ORDER RECEIVED ---');
    console.log(JSON.stringify(orderData, null, 2));
    console.log('---------------------------');
    res.status(201).json({ message: 'Order placed successfully', orderId: Date.now() });
});


app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
