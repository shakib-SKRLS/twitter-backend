const { LikeRepository, TweetRepository } = require("../repository/index");
const { AppError, isValidObjectId } = require("../utils/errors");

class LikeService {
    constructor() {
        this.likeRepository = LikeRepository;
        this.tweetRepository = TweetRepository;
    }

    async toggleLike(modelId, modelType, userId) {
        if (!modelId || !modelType) {
            throw new AppError(400, 'modelId and modelType are required');
        }
        if (modelType !== "Tweet") {
            throw new AppError(400, `Likes on ${modelType} are not supported`);
        }
        if (!isValidObjectId(modelId)) {
            throw new AppError(400, 'Invalid modelId');
        }

        const likeable = await this.tweetRepository.get(modelId);

        if (!likeable) {
            throw new AppError(404, `${modelType} not found`);
        }

        const existingLike = await this.likeRepository.findByUserIdAndLikeable({
            likeable: modelId,
            onModel: modelType,
            user: userId
        });

        let isAdded;
        if (existingLike) {
            likeable.likes.pull(existingLike._id);
            await likeable.save();
            await this.likeRepository.destroy(existingLike._id);
            isAdded = false;
        } else {
            const newLike = await this.likeRepository.create({
                likeable: modelId,
                onModel: modelType,
                user: userId
            });
            likeable.likes.push(newLike._id);
            await likeable.save();
            isAdded = true;
        }

        return isAdded;
    }
}
module.exports = LikeService;