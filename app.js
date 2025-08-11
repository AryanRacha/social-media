const express = require("express");
const app = express();
require("dotenv").config();

const PORT = process.env.PORT;
const SECRET = process.env.SECRET;

const userModel = require("./models/user");
const postModel = require("./models/post");

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const path = require("path");
const cookieParser = require("cookie-parser");
const upload = require("./utils/multerconfig");

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.redirect("/login");
});

app.get("/signup", (req, res) => {
  res.render("signup");
});

app.post("/create", async (req, res) => {
  const { name, age, username, email, password } = req.body;

  const user = await userModel.findOne({ email });
  if (user) return res.send("User already exists");

  bcrypt.genSalt(10, (err, salt) => {
    bcrypt.hash(password, salt, async (err, hash) => {
      const createdUser = await userModel.create({
        name,
        age,
        username,
        email,
        password: hash,
      });

      const token = jwt.sign({ email, userid: createdUser._id }, "secret");
      res.cookie("token", token);

      res.redirect("/home");
    });
  });
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email });
  if (!user) return res.send("No user found");

  bcrypt.compare(password, user.password, (err, result) => {
    if (result) {
      const token = jwt.sign({ email, userid: user._id }, "secret");
      res.cookie("token", token);
      res.redirect("/home");
    } else {
      res.send("Incorrect password");
    }
  });
});

app.get("/profile", isLoggedIn, async (req, res) => {
  const user = await userModel
    .findOne({ email: req.user.email })
    .populate("posts");
  res.render("profile", { user });
});

app.get("/logout", (req, res) => {
  res.cookie("token", "");
  res.redirect("/");
});

app.post("/:page/post", isLoggedIn, async (req, res) => {
  const user = await userModel.findOne({ email: req.user.email });
  const content = req.body.content.trim();

  if (!content) {
    return res.redirect(`/${req.params.page}`);
  }

  const post = await postModel.create({
    user: user._id,
    content,
  });

  user.posts.push(post._id);
  await user.save();

  res.redirect(`/${req.params.page}`);
});

app.get("/:page/like/:postid", isLoggedIn, async (req, res) => {
  const post = await postModel.findOne({ _id: req.params.postid });

  if (post.likes.indexOf(req.user.userid) === -1) {
    post.likes.push(req.user.userid);
  } else {
    post.likes.splice(post.likes.indexOf(req.user.userid), 1);
  }
  await post.save();

  res.redirect(`/${req.params.page}`);
});

app.get("/edit/:postid", isLoggedIn, async (req, res) => {
  const post = await postModel.findOne({ _id: req.params.postid });
  res.render("edit", { post });
});

app.post("/update/:postid", async (req, res) => {
  await postModel.findOneAndUpdate(
    { _id: req.params.postid },
    { content: req.body.newContent }
  );
  res.redirect("/profile");
});

app.get("/delete/:postid", isLoggedIn, async (req, res) => {
  await postModel.findOneAndDelete({ _id: req.params.postid });

  const user = await userModel.findOne({ email: req.user.email });

  user.posts.splice(user.posts.indexOf(req.params.postid), 1);

  await user.save();

  res.redirect("/profile");
});

app.get("/home", isLoggedIn, async (req, res) => {
  const posts = await postModel.find().populate("user");
  res.render("home", { userid: req.user.userid, posts });
});

app.get("/profile/upload", isLoggedIn, (req, res) => {
  res.render("profileupload");
});

app.post("/upload", isLoggedIn, upload.single("image"), async (req, res) => {
  const user = await userModel.findOneAndUpdate(
    { email: req.user.email },
    { profile_pic: req.file.filename }
  );

  res.redirect("/profile");
});

function isLoggedIn(req, res, next) {
  const token = req.cookies.token;
  if (token === "") {
    return res.redirect("/login");
  } else {
    const data = jwt.verify(token, `${SECRET}`);
    req.user = data;
  }
  next();
}

app.listen(process.env.PORT, () => {
  console.log(`Server run at http://localhost:${PORT}`);
});
