import mongoose from "mongoose";

const connectDB = async () => {
  mongoose.connection.on("connected", () => {
    console.log("Mongoose connected to DB");
  });

  mongoose.connection.on("error", (err) => {
    console.log("Mongoose connection failed", err);
  });
  await mongoose.connect(`${process.env.MONGO_URI}`);
};

export default connectDB;
