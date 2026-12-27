import { Router } from "express";
import { validate } from "../middlewares/validate";
import { createTaskSchema, updateTaskSchema } from "../schemas/task.schema";
import { createTask, deleteTask, getTask, updateTask } from "../controllers/task.controller";
import { protect } from "../middlewares/auth.middleware";
import { requireWorkSpaceMember } from "../middlewares/taskAuth.middleware";

export const TaskRouter = Router({mergeParams:true})
TaskRouter.use(protect,requireWorkSpaceMember)

TaskRouter.post("/",validate(createTaskSchema),createTask)
TaskRouter.get("/",getTask)
TaskRouter.put("/:taskId",validate(updateTaskSchema),updateTask)
TaskRouter.delete("/:taskId",deleteTask)
