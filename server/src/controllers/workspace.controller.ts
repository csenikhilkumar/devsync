import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { StatusCodes } from "http-status-codes";
import {
  addMemberInput,
  createWorkSpaceInput,
} from "../schemas/workspace.schema";
import { Workspace } from "../models/workspace";
import { Types } from "mongoose";
import { ApiResponse } from "../utils/ApiResponse";
import { User } from "../models/user";

export const createWorkSpace = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Not authorized");
    }
    const { name, description } = req.body as createWorkSpaceInput;
    const workspace = await Workspace.create({
      name,
      description,
      owner: new Types.ObjectId(userId),
      members: [
        {
          user: new Types.ObjectId(userId),
          role: "owner",
        },
      ],
    });

    res
      .status(StatusCodes.CREATED)
      .json(
        new ApiResponse(
          StatusCodes.CREATED,
          workspace,
          "WorkSpace created SuccessFully",
        ),
      );
  },
);

export const getMyWorkSpace = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Not Authorized");
    }
    const workspaces = await Workspace.find({
      "members.user": new Types.ObjectId(userId),
    })
      .populate("owner", "email name")
      .populate("members.user", "email name")
      .sort({ updatedAt: -1 });

    res
      .status(StatusCodes.OK)
      .json(
        new ApiResponse(
          StatusCodes.OK,
          workspaces,
          "Workspaces fetched successfully",
        ),
      );
  },
);

export const addWorkspaceMember = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const requesterId = req.user?.userId;
    if (!requesterId) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Not authorized");
    }

    const workspaceId = String(req.params.workspaceId);
    const { email, role } = req.body as addMemberInput;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      throw new ApiError(StatusCodes.NOT_FOUND, "workspace not found");
    }

    const requesterMember = workspace.members.find(
      (m) => String(m.user) === requesterId,
    );

    if (
      !requesterId ||
      (requesterMember?.role !== "owner" && requesterMember?.role !== "admin")
    ) {
      throw new ApiError(
        StatusCodes.FORBIDDEN,
        "only Workspace owner or admins can invite members",
      );
    }

    const userToAdd = await User.findOne({ email });
    if (!userToAdd) {
      throw new ApiError(
        StatusCodes.NOT_FOUND,
        "No user found with that email",
      );
    }

    const alreadyMember = workspace.members.some(
      (m) => String(m.user) === String(userToAdd._id),
    );
    if (alreadyMember) {
      throw new ApiError(
        StatusCodes.CONFLICT,
        "user is already a member of this workspace",
      );
    }

    workspace.members.push({
      user: new Types.ObjectId(userToAdd._id),
      role,
    });

    await workspace.save();

    res
      .status(StatusCodes.OK)
      .json(new ApiResponse(StatusCodes.OK, "Member added to workspace"));
  },
);
