import { Request,Response } from "express";
import {User} from "../models/user"
import { asyncHandler } from "../utils/asyncHandler";
import { LoginInput, RegisterInput, registerSchema } from "../schemas/auth.schema";
import { ApiError } from "../utils/ApiError";
import { StatusCodes } from "http-status-codes";
import { generateJwtToken } from "../utils/generateToken";
import { ApiResponse } from "../utils/apiResponse";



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

        const token = await generateJwtToken({
            userId : String(user._id),
            role : user.role
        })
        
console.log(token)
        const userData = {
            id : user._id,
            name : user.name,
            email : user.email,
            role : user.role
        }
        const responseData = {
    user: userData,
    token: token
};

console.log("Response data:", responseData);

console.log("Serialized response:", JSON.stringify(responseData));

        res.
        status(StatusCodes.CREATED).json(
            new ApiResponse(
                StatusCodes.CREATED,
                {user : userData,token},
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


    const token = await generateJwtToken({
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