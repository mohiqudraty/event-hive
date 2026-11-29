import app from "./app";
import { initDB } from "./config/db";
import config from "./config/env";



const startServer = async () => {
  try {
   await initDB()
    app.listen(config.PORT, () => {
      console.log(`Server is running on port: ${config.PORT}`);
    });
  } catch (err) {
    console.error("DataBase Connection Failed!:", err);
    process.exit(1);
  }
};

startServer();
