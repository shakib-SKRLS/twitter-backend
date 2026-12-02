const {TweetRepository, HashtagRepository} = require('../repository/index');
const { AppError, isValidObjectId } = require('../utils/errors');
const Comment = require('../models/comment');
const Like = require('../models/like');
const Hashtag = require('../models/hashtags');

class TweetService {
    constructor() {
        this.tweetRepository = TweetRepository;
        this.hashtagRepository = HashtagRepository;
    }

    async create(data) {
        const content = data.content || '';
        const rawTags = content.match(/#[a-zA-Z0-9_]+/g) || [];
        // Dedupe: "#a #a" must not create two hashtag docs.
        const tags = [...new Set(rawTags.map(tag => tag.substring(1).toLowerCase()))];
        const tweet = await this.tweetRepository.create(data);
        if (tags.length === 0) {
            return tweet;
        }
        // Hashtags are best-effort: a hashtag failure must never turn an
        // already-created tweet into an error for the client.
        try {
            const alreadyPresentHashtags = await this.hashtagRepository.findByName(tags);
            const titleOfPresentTags = alreadyPresentHashtags.map(hashtag => hashtag.title);
            const newHashtags = tags.filter(tag => !titleOfPresentTags.includes(tag)).map(tag => ({ title: tag, tweets: [tweet.id] }));
            if (newHashtags.length > 0) {
                await this.hashtagRepository.bulkCreate(newHashtags);
            }
            for (const tag of alreadyPresentHashtags) {
                tag.tweets.push(tweet.id);
                await tag.save();
            }
        } catch (error) {
            console.error('Warning: failed to index hashtags for tweet', tweet.id, '-', error.message);
        }

        return tweet;
    }

    async list(page, limit) {
        const offset = (page - 1) * limit;
        const [tweets, total] = await Promise.all([
            this.tweetRepository.getAll(offset, limit),
            this.tweetRepository.count()
        ]);
        return { tweets, total, page, limit };
    }

    async getByIdWithComments(id) {
        if (!isValidObjectId(id)) {
            throw new AppError(400, 'Invalid tweet id');
        }
        const tweet = await this.tweetRepository.getWithComments(id);
        if (!tweet) {
            throw new AppError(404, 'Tweet not found');
        }
        const tweetObj = tweet.toObject();
        tweetObj.likeCount = (tweet.likes || []).length;
        return tweetObj;
    }

    async deleteByOwner(id, userId) {
        if (!isValidObjectId(id)) {
            throw new AppError(400, 'Invalid tweet id');
        }
        const tweet = await this.tweetRepository.get(id);
        if (!tweet) {
            throw new AppError(404, 'Tweet not found');
        }
        if (!tweet.user || tweet.user.toString() !== userId.toString()) {
            throw new AppError(403, 'You can only delete your own tweets');
        }
        // Clean up everything attached to the tweet.
        await Comment.deleteMany({ commentable: tweet._id });
        await Like.deleteMany({ likeable: tweet._id, onModel: 'Tweet' });
        await Hashtag.updateMany(
            { tweets: tweet._id },
            { $pull: { tweets: tweet._id } }
        );
        await this.tweetRepository.destroy(id);
        return { deletedTweetId: id };
    }
}

module.exports = TweetService;
