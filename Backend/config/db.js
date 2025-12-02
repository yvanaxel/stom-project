const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  try {
    await mongoose.connect('mongodb+srv://megacodesdev3:XAc0JZNeNa0w2eN8@cluster0.cynnuz8.mongodb.net/limas?retryWrites=true&w=majority&appName=Cluster0');
    console.log("MongoDB Atlas Connected Successfully!");
  } catch (error) {
    console.error("MongoDB Connection Failed:", error);
    process.exit(1);
  }
};

module.exports = connectDB;
