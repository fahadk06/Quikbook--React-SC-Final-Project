const mongoose = require('mongoose');

const connectToMongo = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/quickbookDB');
    console.log("Connected to MongoDB successfully");
  } catch (err) {
    console.log("Connection error:", err);
  }
};

module.exports = connectToMongo; 