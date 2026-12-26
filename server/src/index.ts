import express, { type Request, type Response } from "express"
import env from "dotenv"
import cors from "cors"
import { connectDB } from "./config/db.js"
import { loginAndSignUpRoute } from "./routes/user.routes.js"
import { errorHandler } from "./middlewares/error.middleware.js"
import { requestLogger } from "./middlewares/logger.middleware.js"
import cookieParser from "cookie-parser"
import { connectionRedis } from "./config/Redis.js"
import { Logger } from "./utils/logger.js"
import { WorkSpaceRoutes } from "./routes/workspace.routes.js"
import { TaskRouter } from "./routes/task.route.js"
env.config()

const app = express()
const PORT = process.env.PORT || 8080

app.use(cors())
app.use(express.json())
app.use(requestLogger)
app.use(cookieParser())


app.use("/api/v1",loginAndSignUpRoute)
app.use("/api/v1/workspaces",WorkSpaceRoutes)
app.use("/api/v1/workspaces/:workspaceId/tasks",TaskRouter)



app.get("/api/v1/health/",(req:Request,res:Response)=>{
    res.status(200).json({
        message : "server succefully running"
    })
})

app.use(errorHandler)

const startServer = async():Promise<void>=>{
    await connectDB();
    await connectionRedis();
    app.listen(PORT,()=>{
        Logger.info(`server running on port http://localhost:${PORT}`)
    })

}

startServer()