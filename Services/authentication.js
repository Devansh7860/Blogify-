require("dotenv").config()
const jwt = require("jsonwebtoken")

const secret = process.env.JWT_SECRET || "$ecret"
function generateToken(user){
    const payload = {
        _id : user._id,
        name : user.fullName,
        email : user.email,
        profile : user.profileImageURL
    }
    const token = jwt.sign(payload,secret)
    return token
}

function validateToken(token){
    const payload  = jwt.verify(token , secret)
    return payload
}

module.exports = {
    generateToken,
    validateToken
}
