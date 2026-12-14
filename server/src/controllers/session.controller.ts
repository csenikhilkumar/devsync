import { Request,Response } from "express";
import { StatusCodes } from "http-status-codes";
import {
    verifyRefreshToken,
    RefreshTokenPayload
} from "../utils/generateToken"
import {
    hasRefreshSession,
    deleteRefreshSession,
    revokAllUserSessions
} from "../utils/refreshSession"
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { clearRefreshCookie, issueSessionToken } from "../utils/authSession";
import { User } from "../models/user";
import { ApiResponse } from "../utils/ApiResponse";


export const refreshAccessToken = asyncHandler(
    async(
        req:Request,
        res:Response,
    ):Promise<void>=>{
        const token = req.cookies?.refreshToken  as string | undefined;

        if(!token){
            throw new ApiError(StatusCodes.UNAUTHORIZED,"Refresh token missing");
        };

        let decoded : RefreshTokenPayload;
        try{
            decoded = verifyRefreshToken(token)
        }catch{
            clearRefreshCookie(res)

            throw new ApiError(
                StatusCodes.UNAUTHORIZED,
                "invalid or expired refresh token"
            )
        }

        const sessionExist = await hasRefreshSession(decoded.userId,decoded.jti)

        if(!sessionExist){
            await revokAllUserSessions(decoded.userId,decoded.jti);
            clearRefreshCookie(res)

            throw new ApiError(
                StatusCodes.UNAUTHORIZED,
                "Refresh token reuse dedected. Please Login again"
            )
        }

        await deleteRefreshSession(decoded.userId,decoded.jti)

        const user = await User.findById(decoded.userId)
        if(!user){
            clearRefreshCookie(res)
            throw new ApiError(
                StatusCodes.UNAUTHORIZED,"User no longer exist"
            )
        }

        const accessToken = await issueSessionToken(
            String(user._id),
            user.role,
            res
        )
        res.status(StatusCodes.OK).
            json(
                new ApiResponse(
                    StatusCodes.OK,
                    {accessToken},
                    "Access token refreshed"
                )
            )



    }
)


export const logOutUser = asyncHandler(
    async(
        req : Request,
        res : Response
    ):Promise<void>=>{
        const token = req.cookies?.refreshToken as string | undefined
        if(token){
            try {
                const decoded = verifyRefreshToken(token)
                await deleteRefreshSession(decoded.userId,decoded.jti)
            } catch (error) {
                
            }

            clearRefreshCookie(res)

            res
            .status(StatusCodes.OK)
            .json(
                new ApiResponse(
                    StatusCodes.OK,
                    null,
                    "Logged out SucessFully"
                )
            )
        }
    }
)