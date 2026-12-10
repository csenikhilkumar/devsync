export interface ErrorDetail{
    field? : string,
    message : string
}

export class ApiError extends Error{
    public readonly statusCode : number
    public readonly success : boolean = false
    public readonly errors : ErrorDetail[]

    constructor(
        statusCode : number,
        message :string | "something went wrong",
        errors : ErrorDetail[] = []

    ){
        super(message)
        this.statusCode = statusCode
        this.errors = errors

        Object.setPrototypeOf(this,ApiError.prototype)

    }
}