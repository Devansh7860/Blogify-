// npm start : for production 
// npm run dev : for development (nodemon is a development dependency installed with a -D at end)
require('dotenv').config();

const express = require("express")
const path = require("path");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const Blog = require("./models/blog");
const userRouter = require("./routes/user");
const blogRouter = require("./routes/blog");
const { checkAuthentication } = require("./middlewares/authentication");

const PORT = process.env.PORT || 8000;

const app = express();

// EJS Template Engine
app.set("view engine", "ejs");
app.set("views" , path.resolve("./views"))

// Middlewares
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(checkAuthentication("token"));
app.use(express.static(path.resolve("./public"))); // Serve static files from the public directory

// Routes
app.get("/" , async (req,res) => {
    const allBlogs = await Blog.find({})
    res.render("home", {
        user: req.user, // this will be set by the checkAuthentication middleware
        blogs : allBlogs
    })
})

app.use("/user" , userRouter);
app.use("/blog" , blogRouter);


// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
.then(() => {
    console.log("MongoDb connected successfully")
})



// Server starting
app.listen(PORT, '0.0.0.0' ,  () => {
  console.log(`Server is running on port ${PORT}`);
});