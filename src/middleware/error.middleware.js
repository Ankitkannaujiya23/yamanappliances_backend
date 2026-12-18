import ApiResponse from "../utils/apiResponse.js";
import logger from "../utils/logger.js";


const errorHandler = (err, req, res, next) => {

    logger.error("http.unhandled_error", { error: err });

    return ApiResponse.error(
        res,
        err.message || "Internal Server Error",
        process.env.NODE_ENV === "development"
            ? err.stack
            : null,
        err.statusCode || 500
    );

};

export default errorHandler;
