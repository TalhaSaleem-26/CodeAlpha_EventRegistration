import mongoose from "mongoose";

const DBConnection = async () => {
  try {
    await mongoose.connect(process.env.Url);
    console.log(" MongoDB connected");
  } catch (err) {
    console.error(" DB connection error:", err.message);
    process.exit(1);
  }
};

export default DBConnection;