const express = require('express');
const router = express.Router();
const { createTweet, listTweets, getTweet, deleteTweet } = require('../../controllers/tweet-controller');
const { toggleLike } = require('../../controllers/like-controller');
const { createComment } = require('../../controllers/comment-controller');
const { signUp, login } = require('../../controllers/auth-controller');
const { getUser } = require('../../controllers/user-controller');

const  authenticate  = require('../../middleware/authenticate');

router.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

router.post('/signup', signUp);
router.post('/login', login);

router.post('/likes/toggle', authenticate, toggleLike);
router.post('/tweets', authenticate, createTweet);
router.get('/tweets', listTweets);
router.get('/tweets/:id', getTweet);
router.delete('/tweets/:id', authenticate, deleteTweet);
router.post('/comments', authenticate, createComment);
router.get('/users/:id', getUser);


module.exports = router;
