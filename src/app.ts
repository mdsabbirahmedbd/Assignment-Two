import express from "express"
import cors from 'cors'
import { errorHandler } from './middleware/error.middleware';
import { AppError } from "./utils/AppError";
import authRouter from "./modules/auth/auth.routes";

const app = express() 

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended: true}))

app.use("/api/v1/auth", authRouter)

app.get("/" , (req,res) => {
    res.json({ success: true, message: "Assignment two running "});
})




app.use((req, res, next) => {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
});


app.use(errorHandler)


export default app;