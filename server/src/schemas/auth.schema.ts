import {z} from "zod"

export const registerSchema = z.object({
    name  : z.string().trim().min(2,"Name must be at least 2 charecters"),
    email : z.string().trim().email("Please enter a valid email").toLowerCase(),
    password : z.string().min(6,"Password must be at lease 6 charecters").regex(/[!@#$%^&*(),.?":{}|<>]/,"Password must contain at least one special character")
})

export const loginSchema =  z.object({
    email : z.string().trim().email("Please enter a valid email").toLowerCase(),
    password : z.string().min(6,"Password must be at lease 6 charecters").regex(/[!@#$%^&*(),.?":{}|<>]/,"Password must contain at least one special character")
})

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
