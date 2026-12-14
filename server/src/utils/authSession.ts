import { CookieOptions, Response } from "express";
import { IUser, UserRole } from "../models/user";
import { generateAcessToken, generateRefreshToken } from "./generateToken";
import { saveRefreshSession } from "./refreshSession";

export const BASE_COOKIE_OPTION : CookieOptions = {
    httpOnly : true,
    secure : process.env.NODE_ENV == "production",
    sameSite : "lax",
    path : "/api/auth"
};
const REFRESH_COOKIE_MAX_AGE_MS =  7 * 24 * 60 * 60 * 1000;

export const issueSessionToken = async(
    userId : string,
    role : UserRole,
    res : Response
):Promise<string>=>{
    const jti = crypto.randomUUID()
    const accessToken = generateAcessToken({userId,role})
    const refreshToken = generateRefreshToken({userId,jti})

    await saveRefreshSession(userId,jti)

    res.cookie("refreshToken",refreshToken,{
        ...BASE_COOKIE_OPTION,
        maxAge : REFRESH_COOKIE_MAX_AGE_MS
    })
    return accessToken
}


export const senitizeUser = (user:IUser)=>({
    id:user._id,
    name : user.name,
    email : user.email,
    password : user.password
})

export const clearRefreshCookie = (res:Response):void=>{
    res.clearCookie("refreshToken",BASE_COOKIE_OPTION)
}