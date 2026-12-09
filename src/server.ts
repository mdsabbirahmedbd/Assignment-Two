import app from "./app";
import config from "./config/env";
import { initDB } from "./config/initDB"; // তোমার আসল import যেমন আছে

const StartServer = async () => {
  try {
    await initDB();
    app.listen(config.port, () => {
      console.log(`Server listening on port : http://localhost:${config.port}`);
    });
  } catch (error) {
    console.log("Failed to start server : ", error);
    process.exit(1);
  }
};

if (!process.env.VERCEL) {
  StartServer();
}

export default app;