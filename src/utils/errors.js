const mongoose = require('mongoose');

// Error that carries the HTTP status it should map to.
// Services throw this; controllers translate it into the single error shape.
class AppError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Single success shape used by every controller:
// { success: true, message, data }
const sendSuccess = (res, status, message, data) => {
    return res.status(status).json({
        success: true,
        message,
        data: data === undefined ? null : data
    });
};

// Single error shape used by every controller:
// { success: false, message, error }
// Errors with a status (thrown by services) keep it; anything else is a 500.
const sendError = (res, error, fallbackStatus = 400) => {
    const status = error && error.status ? error.status : fallbackStatus;
    const message = (error && error.message) || 'Something went wrong';
    return res.status(status).json({
        success: false,
        message,
        error: message
    });
};

module.exports = {
    AppError,
    isValidObjectId,
    sendSuccess,
    sendError
};
