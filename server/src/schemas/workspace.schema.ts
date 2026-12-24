import zod, { toLowerCase, z } from "zod";



export const createWorkSpaceSchema = zod.object({
    name : z
        .string()
        .trim()
        .min(2,"Workspace name must be at least 2 characters")
        .max(60,"Workspace name cannot exceed 60 characters"),
    description :z
    .string()
    .min(2,"Description must be at least 2 characters")
    .max(300,"Description cannot exceed 60 characters")
        
})


export const addMemberSchema = z.object({
    email : z.string().trim().email("Please enter a valid email").toLowerCase(),
    role : z.enum(["admin","member"]).default("member")
})


export type createWorkSpaceInput = z.infer<typeof createWorkSpaceSchema>
export type addMemberInput = z.infer<typeof addMemberSchema>