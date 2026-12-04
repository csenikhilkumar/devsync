import mongoose from "mongoose"
import env from "dotenv"
env.config()

const MONGO_URI = process.env.MONGO_URI!
export const connectDB = async ():Promise<void>=>{
    if(!MONGO_URI){
    console.error("Error : MONGO_URI is not defined in .env")
    process.exit(1)
    }

    try {
        const conn = await mongoose.connect(MONGO_URI)
        console.log(`MongoDB Connected : ${conn.connection.host}` )
    } catch (error) {
        console.error("MongoDB is failed to connect :",error)
    }

}
