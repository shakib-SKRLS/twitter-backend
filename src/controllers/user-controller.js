const userService = require('../services/user-service');
const { sendSuccess, sendError } = require('../utils/errors');

const getUser = async (req, res) => {
    try {
        const user = await userService.getUserById(req.params.id);
        return sendSuccess(res, 200, 'User fetched successfully', { user });
    } catch (error) {
        return sendError(res, error, 500);
    }
};

module.exports = {
    getUser
};
