import { constants } from "./constants.js";
const errorHandler = (err,req,res,next) => {
    const statusCode = res.StatusCode ? res.statusCode : 500;
    switch(statusCode){
        case constants.VALIDATION_ERROR:
           res.json({
            title:"VAlidation error",
            message:err.message,
            stackTrace:err.stack 
        });
        break;
         case constants.UNAUTHORIZED:
           res.json({
            title:"Unauthorized",
            message:err.message,
            stackTrace:err.stack 
        });
        break;
         case constants.FORBIDDEN:
           res.json({
            title:"Forbidden",
            message:err.message,
            stackTrace:err.stack 
        });
        break;
         case constants.NOT_FOUND:
           res.json({
            title:"Not_Found",
            message:err.message,
            stackTrace:err.stack 
        });
        break;
        case constants.SERVER_ERROR:
           res.json({
            title:"SERVER_ERROR",
            message:err.message,
            stackTrace:err.stack 
        });
        break;
        default:
            console.log("No error, All good");
            break;

    }
}


export default errorHandler;