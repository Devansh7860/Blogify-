const {Router} = require('express');
const router = Router();
const User = require('../models/user'); 
const Blog = require('../models/blog')

router.get("/signin" , (req,res) => {
    res.render('signin'); 
})
router.get("/signup" , (req,res) => {
    res.render('signup'); 
})

router.get("/logout" , (req,res) => {
    res.clearCookie("token").redirect("/");
})

router.get("/blogs" , async (req,res) => {
    const blogs = await Blog.find({author : req.user._id})
    return res.render('myblogs' , {
        user : req.user,
        blogs : blogs

    })
})


router.post("/signin" , async (req,res) => {
    const {email,password} = req.body
    try{
        const token = await User.matchPasswordGenerateToken(email,password)
        res.cookie("token" , token).redirect("/")
    }
    catch(error){
        return res.render("signin", {
            error: error.message
        })

    }
    
})

router.post("/signup" , async (req,res) => {
    const {fullName,email,password} = req.body;
    await User.create({
        fullName,
        email,
        password
    })
    res.redirect("/")
})


module.exports = router 