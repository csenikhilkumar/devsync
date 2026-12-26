import { Router } from "express";
import { validate } from "../middlewares/validate";
import { createTaskSchema } from "../schemas/task.schema";
import { createTask } from "../controllers/task.controller";
import { protect } from "../middlewares/auth.middleware";
import { requireWorkSpaceMember } from "../middlewares/taskAuth.middleware";

export const TaskRouter = Router({mergeParams:true})
TaskRouter.use(protect,requireWorkSpaceMember)

TaskRouter.post("/",validate(createTaskSchema),createTask)