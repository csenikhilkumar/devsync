import Redis from "ioredis";
import { Logger } from "../utils/logger";

let redisClient : Redis | null = null;

export const getRedis = ():Redis=>{
    if(!redisClient){
        const redisUrl = process.env.REDIS_URL

        if(!redisUrl){
            throw new Error("Redis Url is not defined in .env")

        }

        redisClient = new Redis(redisUrl)

        redisClient.on("connect",()=>{
            Logger.info("Redis Connected")
        })

        redisClient.on("error",(err:Error)=>{
            Logger.error("Redis connection error",err)
        })

        
    }
    return redisClient    
}

export const connectionRedis = async ():Promise<void>=>{
    const client = getRedis()
    await client.ping()
}