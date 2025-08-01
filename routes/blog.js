const {Router} = require('express');
const router = Router();
const Blog = require('../models/blog');
const Comment = require('../models/comment');
const multer = require('multer');
const path = require('path');
const { storage } = require("../cloudinary"); 

router.get("/create", (req, res) => {
    res.render('addBlog', {
        user : req.user // Assuming req.user is set by authentication middleware
    });
})

// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, path.resolve('./public/uploads'));
//     },
//     filename: (req, file, cb) => {
//         const fileName = `${Date.now()}-${file.originalname}`;
//         cb(null, fileName);
//     }
// });
const upload = multer({ storage });

router.post("/create" , upload.single("coverImage") , async  (req, res) => {
    const {title,body} = req.body;
    const blog = await Blog.create({
        title : title,
        body : body,
        coverImageURL : req.file.path, 
        author : req.user._id
    });
    return res.redirect(`/blog/${blog._id}`); // Redirect to the newly created blog post
})

router.get("/:id" , async (req,res) => {
    const blog = await Blog.findById(req.params.id).populate('author') // Populate will replace the author id with the actual user document
    if (!blog) {
        return res.status(404).send('Blog not found');
    }
    const comments = await Comment.find({blogId : req.params.id}).populate('createdBy'); // Populate will replace the createdBy id with the actual user document})
    res.render("blog" , {
        user : req.user,
        blog : blog,
        comments : comments
    })
})

router.post("/comment/:blogId" , async (req,res) =>{
    await Comment.create({
        content : req.body.content,
        blogId : req.params.blogId,
        createdBy : req.user._id
    })
    return res.redirect(`/blog/${req.params.blogId}`)
} )






module.exports = router;