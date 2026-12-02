const LikeService = require('../services/like-service.js');
const { sendSuccess, sendError } = require('../utils/errors');

const likeService = new LikeService();

const toggleLike = async (req, res) => {
    try {
        const { modelId, modelType } = req.body;
        const userId = req.user.id;
        const result = await likeService.toggleLike(modelId, modelType, userId);
        return sendSuccess(res, 200, 'Like status updated successfully', { isAdded: result });
    } catch (error) {
        console.error('Error toggling like:', error);
        return sendError(res, error, 500);
    }
};

module.exports = {
    toggleLike
};
