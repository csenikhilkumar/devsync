import mongoose, { Document,Schema } from "mongoose"
import bcrypt, { genSalt } from "bcrypt"


export type UserRole = "member" | "admin"

export interface IUser extends Document{
    name : string,
    email : string,
    password : string,
    role : UserRole,
    comparePassword(candidatePassword : string) : Promise<boolean>
}

const userSchema = new Schema<IUser>(
    {
        name : {
            type : String,
            required  : [true,"Name is required"],
            trim : true,
        },

        email : {
            type : String,
            required : [true , "email is required"],
            unique : true ,
            lowercase : true,
            trim : true
        },

        password : {
            type : String,
            required : [true, "password required "],
            minlength : 6,
            trim : true
        },
        
        role : {
            type : String,
            enum : ["member","admin"],
            default : "member"
        }
    },
    {timestamps : true}
)

userSchema.pre("save",async function(){
    if (!this.isModified("password")) return ;
    const salt = await genSalt(10)
    this.password = await bcrypt.hash(this.password,salt)

})

userSchema.methods.comparePassword = async function (
    candidatePassword : string
) : Promise<boolean>{
    return await bcrypt.compare(candidatePassword,this.password)
}

export const User = mongoose.model<IUser>("User",userSchema)