import mongoose, {Document,Schema,Types} from "mongoose"

export type taskStatus = "pending" | "in_progress" | "done"
export type taskPriority = "low" | "medium" | "high" 

export interface ITask extends Document {
    title : string,
    description? : string,
    status : taskStatus,
    priority : taskPriority,
    workspace : Types.ObjectId,
    createdBy : Types.ObjectId,
    assignedTo? : Types.ObjectId,
    dueDate? : Date

}

export const taskSchema = new Schema<ITask>(
    {
        title : {
            type : String,
            required : [true,"task title is required"],
            trim : true,
            minlength : 2 ,
            maxlength : 120,
        },
        description : {
            type : String,
            trim : true,
            maxlength : 1000
        },
        status : {
            type : String,
            enum : ["pending","in_progress","done"],
            default : "pending"
        },
        priority : {
            type : String,
            enum : ["low","medium","high"],
            default : "medium"
        },
        workspace : {
            type : Schema.Types.ObjectId,
            trim : true,
            required : true
        },
        createdBy : {
            type : Schema.Types.ObjectId,
            required : true,
            trim : true
        },
        assignedTo : {
            type : Schema.Types.ObjectId,
            trim : true
        },
        dueDate : {
            type : Date
        }
    }
)


export const Task = mongoose.model<ITask>("tasks",taskSchema)