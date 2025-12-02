const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const businessRoutes = require('./routes/businessRoutes');
const cors = require('cors');
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const path = require('path');
const productRoutes = require("./routes/productRoutes");
const clientRoutes = require("./routes/clientRoutes");
const historyRoutes = require("./routes/history")
const stockRoutes = require("./routes/stockRoutes")
const activities = require("./routes/activitiesRoutes")
const settingsRoutes = require("./routes/settingsRoutes")
const dailywork = require("./routes/dailyworkRoutes")
const batchRoutes = require("./routes/batchRoutes")
const sellRoutes = require("./routes/sellRoutes")
const analytics = require("./routes/analyticsRoutes")
const autoCloseStaleWorkDays = require("./utils/workdayScheduler")

dotenv.config();
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json({ limit: "50mb" }));
const allowedOrigins = [
  'http://localhost:5173',
  'https://linkfy-limas.web.app'         
];


app.use(cors({
  origin: function (origin, callback) {
    // requests with no origin (like mobile apps, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      return callback(new Error(`CORS error: ${origin} not allowed`));
    }
  },
  credentials: true,
}));
app.use(cookieParser());
app.use(morgan("combined"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.get('/', (req, res) => {
  res.send("Hello! Backend server is working!");
});

//App main routes for all requests from client
app.use('/api/auth', authRoutes);
app.use('/api/business', businessRoutes);
app.use("/api/products", productRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/history", historyRoutes)
app.use("/api/stock", stockRoutes)
app.use("/api/activities", activities)
app.use("/api/settings", settingsRoutes)
app.use("/api/workdays", dailywork)
app.use("/api/batch", batchRoutes)
app.use("/api/sell", sellRoutes)
app.use("/api/analytics", analytics)
autoCloseStaleWorkDays()


// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});