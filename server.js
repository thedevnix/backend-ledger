require("dotenv").config();
console.log("Mongo URI exists:", !!process.env.MONGO_URI);

const app = require("./src/app");
const connectToDB = require("./src/config/db");

async function startServer() {
  try {
    console.log("Connecting to MongoDB...");

    await connectToDB();

    app.listen(3000, () => {
      console.log("Server is Running on Port no 3000");
    });

  } catch (err) {
    console.log("Startup Error:", err.message);
  }
}

startServer();