const CommentRepository = require('../repository/comment-repository');
const TweetRepository = require('../repository/tweet-repository');
const { AppError, isValidObjectId } = require('../utils/errors');

class CommentService {
    constructor() {
        this.commentRepository = CommentRepository;
        this.tweetRepository =  TweetRepository;
    }

    async create(modelId, modelType, userId, content) {
        if (!modelId || !modelType) {
            throw new AppError(400, 'modelId and modelType are required');
        }
        if (modelType !== 'Tweet' && modelType !== 'Comment') {
            throw new AppError(400, 'Unknown model type');
        }
        if (!isValidObjectId(modelId)) {
            throw new AppError(400, 'Invalid modelId');
        }
        if (!content || !content.trim()) {
            throw new AppError(400, 'Comment content is required');
        }

        let commentable;
        if (modelType == 'Tweet') {
            commentable = await this.tweetRepository.get(modelId);
        } else {
            commentable = await this.commentRepository.findById(modelId);
        }

        if (!commentable) {
            throw new AppError(404, `${modelType} not found`);
        }

        const comment = await this.commentRepository.create({
           content: content.trim(),
           userEmail: userId,
           onModel: modelType,
           commentable: modelId,
           comments: [],

        });
       commentable.comments.push(comment._id);
       await commentable.save();
       return comment;
    }

}

module.exports = CommentService;
