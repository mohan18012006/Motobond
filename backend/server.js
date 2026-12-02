require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const getJwtSecret = require('./config/jwt');
const Order = require('./models/Order');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

const productRoutes = require('./routes/productRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const orderRoutes = require('./routes/orderRoutes');
const stockHistoryRoutes = require('./routes/stockHistoryRoutes');
const employeeRoutes = require('./routes/employeeRoutes');

app.use('/api/products', productRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/stock-history', stockHistoryRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      database:
        mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    },
  });
});

app.use(notFound);
app.use(errorHandler);

async function start() {
  getJwtSecret();
  await connectDB();
  await Order.init();
  const port = Number(process.env.PORT) || 5000;
  return app.listen(port, () => {
    console.log(`Motobond API listening on http://localhost:${port}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error(`Unable to start the API: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { app, start };
