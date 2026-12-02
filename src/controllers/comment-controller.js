const commentService = require('../services/comment-service');
const { sendSuccess, sendError } = require('../utils/errors');

const commentServiceInstance = new commentService();

const createComment = async (req, res) => {
    try {
        const { modelId, modelType, content } = req.body;
        const comment = await commentServiceInstance.create(modelId, modelType, req.user.id, content);
        return sendSuccess(res, 201, 'Comment created successfully', { comment });
    } catch (error) {
        return sendError(res, error, 400);
    }
};

module.exports = {
    createComment
};
