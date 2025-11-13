import mongoose from "mongoose";

const connectDB = async () => {
  try {
    // ⚠️ Modern Mongoose (v6.0.0+) no longer requires 'useNewUrlParser'
    // or 'useUnifiedTopology' as they are the default behavior.
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;