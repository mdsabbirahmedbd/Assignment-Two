import app from "./app";
import config from "./config/env";

const StartServer = async () => {
 try {
    app.listen(config.port, () => {
        console.log(`Server listening on port : http://localhost:${config.port}`)
      })
 } catch (error) {
    console.log("Field server action : ", error)
 }
}


StartServer()

