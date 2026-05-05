const UserModel = require('../models/userModel')
const jwt = require('jsonwebtoken')

exports.isLoggedIn = async (req, res, next) => {
    let token = req.headers['authorization']?.toString().split(" ")[1]
    if(!token){
        return res.status(401).json({error:"User not logged in, or , No authorization token found."})
    }
    let decoded = jwt.decode(token)

    if(!decoded._id){
        return res.status(401).json({error:"Invalid token"})
    }

    let user = await UserModel.findById(decoded._id)

    if(!user){
        return res.status(401).json({error:"Invalid User"})
    }

    next()
}

exports.isAdmin = async (req, res, next) => {
    let token = req.headers['authorization']?.toString().split(" ")[1]
    if(!token){
        return res.status(401).json({error:"User not logged in, or , No authorization token found."})
    }
    let decoded = jwt.decode(token)

    if(!decoded._id){
        return res.status(401).json({error:"Invalid token"})
    }

    let user = await UserModel.findById(decoded._id)

    if(!user){
        return res.status(401).json({error:"Invalid User"})
    }

    if(user.role != 1){
        return res.status(403).json({error:"You must be admin to access this resource"})
    }

    next()
}