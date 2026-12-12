import { CookieOptions, Request,Response } from "express";
import {User, UserRole} from "../models/user"
import { asyncHandler } from "../utils/asyncHandler";
import { LoginInput, RegisterInput, registerSchema } from "../schemas/auth.schema";
import { ApiError } from "../utils/ApiError";
import { StatusCodes } from "http-status-codes";
import { generateAcessToken, generateRefreshToken } from "../utils/generateToken";
import { ApiResponse } from "../utils/ApiResponse";
import crypto from "crypto"
import { saveRefreshToken } from "../utils/refreshSession";

const BASE_COOKIE_OPTION : CookieOptions = {
    httpOnly : true,
    secure : process.env.NODE_ENV == "production",
    sameSite : "lax",
    path : "/api/auth"
};

const REFRESH_COOKIE_MAX_AGE_MS =  7 * 24 * 60 * 60 * 1000;

const issueSessionToken = async(
    userId : string,
    role : UserRole,
    res : Response
):Promise<string>=>{
    const jti = crypto.randomUUID()
    const accessToken = generateAcessToken({userId,role})
    const refreshToken = generateRefreshToken({userId,jti})

    await saveRefreshToken(userId,jti)

    res.cookie("refreshToken",refreshToken,{
        ...BASE_COOKIE_OPTION,
        maxAge : REFRESH_COOKIE_MAX_AGE_MS
    })
    return accessToken
}

export const registerUser = asyncHandler(
    async(req:Request,res:Response) : Promise<void> =>{
        const {name,email,password} = req.body as RegisterInput;
        const existingUser = await User.findOne({email});
        if(existingUser){
            throw new ApiError(StatusCodes.CONFLICT,"Email is allready registered")

        }

        const user = await User.create({
            name ,
            email,
            password
        })
        console.log(user)

        const accessToken = await issueSessionToken(
            String(user._id),
            user.role,
            res
        );
        console.log(accessToken)
        
        const userData = {
            id : user._id,
            name : user.name,
            email : user.email,
            role : user.role
        }
       


        res.
        status(StatusCodes.CREATED).json(
            new ApiResponse(
                StatusCodes.CREATED,
                {user : userData,accessToken},
                "user registered successfully"
            )
        )

    }
)


export const loginUser = asyncHandler(async(req:Request,res:Response):Promise<void> =>{
    const {email,password} = req.body as LoginInput
    const candidatePassword = password
    const user = await User.findOne({email}).select("+password")

    if(!user){
        throw new ApiError(StatusCodes.UNAUTHORIZED,"invalid email or password")
    }

    const isMatch = await user.comparePassword(candidatePassword)
    if(!isMatch){
        throw new ApiError(StatusCodes.UNAUTHORIZED,"invalid email or password")
    }


    const token = await generateAcessToken({
        userId : String(user._id),
        role : user.role
    })

    const userData = {
        id : user._id,
        name : user.name,
        email : user.email,
        role : user.role
    }

    res
    .status(StatusCodes.OK)
    .json(
        new ApiResponse(
            StatusCodes.OK,
            {token,user : userData},
            "Login successFully"
            
        )
    )
})


export const getMe = asyncHandler(async(req:Request,res:Response):Promise<void>=>{
    const user = await User.findById(req.user?.userId)

    if(!user){
        throw new ApiError(StatusCodes.NOT_FOUND,"user not found")
    }
     res.status(StatusCodes.OK).json(
        new ApiResponse(
            StatusCodes.OK,
            {
                id : user._id,
                name : user.name,
                email : user.email,
                role : user.role
            },
            "Current user fetched successfully"
        )
     )

})