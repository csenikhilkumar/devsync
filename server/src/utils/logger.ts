import winston, { level, transports } from "winston"

const {combine,colorize,timestamp,errors,printf,json} = winston.format

const consoleFormat = combine(
    colorize ({all:true}),
    timestamp({format : "YYYY-MM-DD HH:mm:ss"}),
    errors({stack:true}),
    printf(({
        timestamp,level,message,stack
    })=>{
        return `[${timestamp}] ${level} : ${stack || message}` 
    })
)

export const Logger = winston.createLogger({
    level : process.env.NODE_ENV === "production" ? "info" : "debug",
    format : combine(timestamp(),errors({stack:true}),json()),
    transports : [
        new winston.transports.Console({format : consoleFormat}),
        new winston.transports.File({filename : "logs/error.log",level : "error"}),
        new winston.transports.File({filename : "logs/combined.log"})
    ]

})