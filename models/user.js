const {Schema , model} = require('mongoose');
const { createHmac ,  randomBytes } = require('crypto');
const {generateToken , validateToken} = require("../Services/authentication")

const userSchema = new Schema({
    fullName : {
        type : String,
        required : true
    }, 
    email : {
        type : String,
        required : true,
        uniqe : true
    },
    password : {
        type : String,
        required : true
    },
    salt : {
        type : String,
    },
    profileImageURL : {
        type : String,
        default: "/images/userImage.jpg"
    },
    roles : {
        type : "String",
        enum : ["USER", "ADMIN"],
        default : "USER"
    }
} , {timestamps : true})

// This middleware will run before saving the user to the database
userSchema.pre("save" , function(next){
    const user = this;
    if(!user.isModified("password")){ // if the password is not modified, we don't need to hash it again
        return next(); 
    }
    // Hashing logic here 
    const salt = randomBytes(16).toString(); // a random key of 16 bytes using which we will hash the password
    const hashedPassword = createHmac("sha256" , salt).update(user.password).digest("hex");

    user.password = hashedPassword;
    user.salt = salt;
    next();
})

userSchema.static("matchPasswordGenerateToken" , async function(email,password){
    const user = await this.findOne({email})
    if(!user) throw new Error("User not found")

    const salt = user.salt
    const hashpw = createHmac("sha256" , salt).update(password).digest("hex")
    if(hashpw != user.password){
        throw new Error("Incorrect password")
    }
    const token = generateToken(user)
    return token;

})

const User = model("user" , userSchema);

module.exports = User;