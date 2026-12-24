import mongoose, { Document,Schema, Types } from "mongoose";

export type workspaceRole = "admin" | "owner" | "member";

export interface IWorkspaceMember {
  user: Types.ObjectId;
  role: workspaceRole;
}

export interface IWorkspace extends Document {
  name: string;
  description: string;
  owner: Types.ObjectId;
  members: IWorkspaceMember[];
}

const workspaceSchema = new mongoose.Schema<IWorkspace>(
  {
    name: {
      type: String,
      required: [true, "Workspace name is required"],
      trim: true,
      minLength: 2,
      maxLength: 60,
    },
    description: {
      type: String,
      trim: true,
      maxLength: 300,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        role: {
          type: String,
          enum: ["owner", "member", "admin"],
          default: "member",
        },
      },
    ],
  },
  { timestamps: true },
);

export const Workspace = mongoose.model<IWorkspace>(
  "workspace",
  workspaceSchema,
);
