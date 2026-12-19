const mongoose = require("mongoose");

async function connectDB() {
  await mongoose.connect(process.env.MONGODB_URI, {
    maxPoolSize: 10, 
  });
  console.log("Connected to MongoDB Atlas");
}

module.exports = connectDB;