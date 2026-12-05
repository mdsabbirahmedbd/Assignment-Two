import app from "./app";
import config from "./config/env";
import { initDB } from "./config/initDB";


const StartServer = async () => {
  try {

     await initDB()
     console.log("Database connected")
    app.listen(config.port, () => {
      console.log(`Server listening on port : http://localhost:${config.port}`);
    });
  } catch (error) {
    console.log("Field server action : ", error);
  }
};

StartServer();
