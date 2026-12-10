import statusCodes from "http-status-codes"


export class ApiResponse<T>{
    public readonly statusCode : number;
    public readonly success : boolean;
    public readonly message : string;
    public readonly data : T


    constructor(statusCode : number ,data:T,message = "success"){
        this.statusCode = statusCode;
        this.success = statusCode < statusCodes.INTERNAL_SERVER_ERROR
        this.message = message;
        this.data = data
    }
}