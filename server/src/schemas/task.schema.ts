import {z} from "zod"

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/,"Invalid ID formate")

export const createTaskSchema = z.object({
    title : z.string().trim().min(2,"Title must be atleast 2 characters").max(120,"title length exceed 120 charecters"),
    description : z.string().trim().min(2,"description must be atleast 2 characters").max(1000,"description length exceeds characters"),
    status : z.enum(["pending","in_progress","done"]).default("pending"),
    priority : z.enum(["low","medium","high"]).default("medium"),
    assignedTo : objectIdSchema.optional(),
    dueDate : z.coerce.date().optional()
})


export const updateTaskSchema = z.object({
    title : z.string().trim().min(2).max(120).optional(),
    description : z.string().trim().min(2).max(1000).optional(),
    status : z.enum(["pending","in_progress","done"]).optional(),
    priority : z.enum(["low","medium","high"]).optional(),
    assignedTo : objectIdSchema.nullable().optional(),
    dueDate : z.coerce.date().nullable().optional()
})

export type createTaskSchemaInput = z.infer<typeof createTaskSchema>
export type updateTaskSchemaInput = z.infer<typeof updateTaskSchema>