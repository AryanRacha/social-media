const mongoose = require("mongoose");

mongoose.connect(`${MONGO_URI}`);

const userSchema = mongoose.Schema({
  name: String,
  age: Number,
  username: String,
  profile_pic: {
    type: String,
    default: "default.png",
  },
  email: String,
  password: String,
  posts: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "post",
    },
  ],
});

module.exports = mongoose.model("user", userSchema);
