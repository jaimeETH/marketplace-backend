require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose'); // ✅ FIXED

const app = express();

app.use(express.json());

// DB CONNECTION
mongoose.connect('mongodb://admin:jaime12@ac-nyprbzj-shard-00-00.tcm9owv.mongodb.net:27017,ac-nyprbzj-shard-00-01.tcm9owv.mongodb.net:27017,ac-nyprbzj-shard-00-02.tcm9owv.mongodb.net:27017/marketplace?ssl=true&replicaSet=atlas-qevear-shard-0&authSource=admin&appName=Cluster0')
  .then(() => console.log('MongoDB Connected ✔️'))
  .catch(err => console.log(err));

// ROUTES
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

const productRoutes = require('./routes/productRoutes');
app.use('/api/products', productRoutes);

// TEST ROUTE
app.get('/test', (req, res) => {
  res.send('API working');
});

// START SERVER
app.listen(3000, () => {
  console.log('Server running on http://localhost:3000 🚀');
});