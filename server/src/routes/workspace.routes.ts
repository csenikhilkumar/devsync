import { Router } from "express";
import { protect } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate";
import { addWorkspaceMember, createWorkSpace, getMyWorkSpace } from "../controllers/workspace.controller";
import { createWorkSpaceSchema } from "../schemas/workspace.schema";

export const WorkSpaceRoutes = Router();

WorkSpaceRoutes.use(protect)

WorkSpaceRoutes.post("/",validate(createWorkSpaceSchema),createWorkSpace)
WorkSpaceRoutes.get("/getMyWorkSpace",getMyWorkSpace)
WorkSpaceRoutes.post("/:workspaceId/member",addWorkspaceMember) 