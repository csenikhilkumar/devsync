import jwt from "jsonwebtoken"
import env from "dotenv"
env.config()

interface AccessTokenPayload{
    userId : string,
    role : string
}

export interface RefreshTokenPayload{
    userId : string;
    jti : string
}

const getEnvSecret = (key : "JWT_ACCESS_TOKEN_SECRET" | "JWT_REFRESH_TOKEN_SECRET"):string=>{
    const secret = process.env[key]
    if(!secret){
        throw new Error(`${key} is not defind in .env`)
    }

    return secret

}

export const generateAcessToken = (payload : AccessTokenPayload):string=>{
    const secret = getEnvSecret("JWT_ACCESS_TOKEN_SECRET")

    return jwt.sign(payload,secret,{expiresIn:"7d"})

    
} 

export const generateRefreshToken = (payload : RefreshTokenPayload):string=>{
    const secret = getEnvSecret("JWT_REFRESH_TOKEN_SECRET")
    return jwt.sign(payload,secret,{expiresIn:"15m"})

    
}

export const verifyRefreshToken = (token : string):RefreshTokenPayload=>{
    const secret = getEnvSecret("JWT_REFRESH_TOKEN_SECRET")
    const decoded = jwt.verify(token,secret)

    if(typeof decoded === "string" || !decoded.userId || !decoded.jti){
        throw new Error("invalid refresh token payload")
        
    }
    return {
        userId : String(decoded.userId),
        jti : String(decoded.jti)
    }
}