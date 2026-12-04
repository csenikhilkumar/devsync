import express, { type Request, type Response } from "express"
import env from "dotenv"
import cors from "cors"
import { connectDB } from "./config/db.js"
env.config()

const app = express()
const PORT = process.env.PORT || 8080

app.use(cors())
app.use(express.json())
app.get("/api/health",(req:Request,res:Response)=>{
    res.status(200).json({
        message : "server succefully running"
    })
})


app.listen(PORT,async()=>{
    await connectDB()
    console.log(`server is running on port ${PORT}`)
})