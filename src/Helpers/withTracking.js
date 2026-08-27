import ApiStatsRepository from "../Data Access/Repositories/ApiStatsRepository.js";
import logger from "./logger.js";

//withTracking is a high order function that receives a fuction (a controller)
//and returns another function that does the same, plus the register of the tracking around it.
//it does not modify the original controller
export const withTracking = (controllerFn) => async (req, res, next) =>{
    const startTime = Date.now();

    await controllerFn(req, res, next);

    //when this runs the controller alredy called a res.status(x).json
    //thats why res.statusCode alredy comes, without needing to hook the res.send/res.json
    const responseTime = Date.now() - startTime;

    //"Fire and forget" if the log fails it shouldn't break the answer that the client alredy
    //got, so thats why there is no await here and the error is logged apart.
    ApiStatsRepository.create({
        endpointAccess: req.originalUrl,
            requestMethod: req.method,
            statusCode: res.statusCode,
            responseTime,
            userId: req.user?.id ?? null,
        })
        .catch((err) => logger.error(err));
};

//so to not need to wrapp the whole controller per controller, we pass the entire module
//of the controller with all the exports and we return a copy with each function alredy wrapped.
export const wrapControllerWithTracking = (controller)=>
    Object.fromEntries(Object.entries(controller).map(([name, fn])=>[name, withTracking(fn)]));