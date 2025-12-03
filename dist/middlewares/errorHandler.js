"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFound = exports.errorHandler = exports.AppError = void 0;
class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
const errorHandler = (err, req, res, _next) => {
    err.statusCode = err.statusCode || 500;
    err.message = err.message || 'Internal Server Error';
    // Log error for debugging
    console.error('=== Error Handler ===');
    console.error('Path:', req.method, req.path);
    console.error('Error:', err.message);
    console.error('Status:', err.statusCode);
    if (err.name)
        console.error('Error Name:', err.name);
    if (process.env.NODE_ENV === 'development') {
        console.error('Stack:', err.stack);
    }
    // MongoDB duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern)[0];
        err.message = `${field} already exists`;
        err.statusCode = 400;
    }
    // MongoDB validation error
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map((e) => e.message);
        err.message = messages.join(', ');
        err.statusCode = 400;
    }
    // MongoDB cast error - only if not already a custom AppError
    if (err.name === 'CastError' && !err.isOperational) {
        err.message = `Invalid ID format: ${err.path}`;
        err.statusCode = 400;
    }
    res.status(err.statusCode).json({
        success: false,
        message: err.message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};
exports.errorHandler = errorHandler;
const notFound = (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
    });
};
exports.notFound = notFound;
//# sourceMappingURL=errorHandler.js.map