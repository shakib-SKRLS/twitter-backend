const mongoose = require("mongoose");

const tweetSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
    maxlength: [280, "tweet cannot be more than 280 char"]
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Like"
  }],
  comments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Comment"
  }],
  image: {
    type: String
  }
 
}, { timestamps: true });

const Tweet = mongoose.model("Tweet", tweetSchema);
module.exports = Tweet;
