import jwt from "jsonwebtoken"
import env from "dotenv"
env.config()

interface tokenPayload{
    userId : string,
    role : string
}

export const generateJwtToken = async(payload : tokenPayload):Promise<string>=>{
    const secret = process.env.JWT_SECRET!

    if(!secret){
        console.log("JWT_SERCRET is no defined in .env")
    }

    const token = jwt.sign(payload,secret,{expiresIn:"7d"})

    return token
} 