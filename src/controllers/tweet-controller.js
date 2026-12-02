const TweetService = require('../services/tweet-service');
const { sendSuccess, sendError } = require('../utils/errors');
const tweetService = new TweetService();

// Image upload is optional: only use the S3 uploader when a bucket is
// configured, otherwise tweets are created without an image.
let singleUploader = null;
if (process.env.BUCKET_NAME) {
    const upload = require("../config/file-upload-s3-config");
    singleUploader = upload.single('image');
}

const MAX_TWEET_LENGTH = 280;

const createTweet = async (req, res) => {
    const run = async () => {
        try {
            const content = typeof req.body.content === 'string' ? req.body.content.trim() : '';
            if (!content) {
                return sendError(res, { status: 400, message: 'Tweet content is required' });
            }
            if (content.length > MAX_TWEET_LENGTH) {
                return sendError(res, { status: 400, message: `Tweet cannot be more than ${MAX_TWEET_LENGTH} characters` });
            }
            // Whitelist the payload: never let the client set likes,
            // comments, _id or the author — the author is the logged-in user.
            const payload = {
                content,
                user: req.user.id
            };
            if (req.file) {
                payload.image = req.file.location;
            }
            const tweet = await tweetService.create(payload);
            return sendSuccess(res, 201, 'Tweet created successfully', tweet);
        } catch (error) {
            return sendError(res, error, 400);
        }
    };

    // With S3 configured, parse the optional image first; otherwise skip multer.
    if (singleUploader) {
        singleUploader(req, res, async function (err) {
            if (err) {
                return sendError(res, { status: 500, message: err.message || err });
            }
            await run();
        });
    } else {
        await run();
    }
};

const listTweets = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        let limit = parseInt(req.query.limit, 10) || 20;
        limit = Math.min(100, Math.max(1, limit));
        const result = await tweetService.list(page, limit);
        return sendSuccess(res, 200, 'Tweets fetched successfully', result);
    } catch (error) {
        return sendError(res, error, 500);
    }
};

const getTweet = async (req, res) => {
    try {
        const tweet = await tweetService.getByIdWithComments(req.params.id);
        return sendSuccess(res, 200, 'Tweet fetched successfully', tweet);
    } catch (error) {
        return sendError(res, error, 500);
    }
};

const deleteTweet = async (req, res) => {
    try {
        const result = await tweetService.deleteByOwner(req.params.id, req.user.id);
        return sendSuccess(res, 200, 'Tweet deleted successfully', result);
    } catch (error) {
        return sendError(res, error, 500);
    }
};

module.exports = { createTweet, listTweets, getTweet, deleteTweet };
