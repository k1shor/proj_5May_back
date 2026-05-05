const UserModel = require('../models/userModel')
const TokenModel = require('../models/tokenModel')

const bcrypt = require('bcrypt')
const crypto = require('crypto')
const { emailSender } = require('../utils/emailSender')

const jwt = require('jsonwebtoken')

// register
exports.register = async (req, res) => {
    // destructuring the body
    const { username, email, password } = req.body
    // check if username is available or not
    let usernameExists = await UserModel.findOne({ username })
    if (usernameExists) {
        return res.status(400).json({ error: "Username already exists." })
    }

    // check if email is already registered or not
    let emailExists = await UserModel.findOne({ email })
    if (emailExists) {
        return res.status(400).json({ error: "Email already registered." })
    }

    // encrypt the password
    let saltRounds = 10
    let salt = await bcrypt.genSalt(saltRounds)
    console.log(salt)
    let hashedPassword = await bcrypt.hash(password, salt)

    // add user to database
    let userToRegister = await UserModel.create({
        username,
        email,
        password: hashedPassword
    })

    if (!userToRegister) {
        return res.status(400).json({ error: "Something went wrong." })
    }
    // generate verification token
    let tokenToSend = await TokenModel.create({
        user: userToRegister._id,
        token: crypto.randomBytes(16).toString('hex')
    })
    if (!tokenToSend) {
        return res.status(400).json({ error: "Something went wrong" })
    }

    // const URL = `http://localhost:5000/verify/${tokenToSend.token}`
    const URL = `http://localhost:5173/verify/${tokenToSend.token}`
    // send token in email
    emailSender({
        from: 'noreply@something.com',
        to: email,
        subject: "Verification email",
        text: `Click on the following link or copy paste it in browser to verify your account.${URL}`,
        html: `<a href = '${URL}'><button>Verify</button></a>`
    })

    // notify user
    res.send({ message: "User registered successfully.", userToRegister, tokenToSend })
}

// verify user
exports.emailVerification = async (req, res) => {
    // get token from url
    // let token = req.params.token

    // verify if the token is valid or not
    let tokenObj = await TokenModel.findOne({ token: req.params.token })
    if (!tokenObj) {
        return res.status(400).json({ error: "Invalid token or token may have expired" })
    }

    // find user
    let userToVerify = await UserModel.findById(tokenObj.user)
    if (!userToVerify) {
        return res.status(400).json({ error: "User not found" })
    }
    // check user if already verified
    if (userToVerify.isVerified) {
        return res.status(400).json({ error: "User already verified" })
    }
    // verify user
    userToVerify.isVerified = true
    userToVerify = await userToVerify.save()
    if (!userToVerify) {
        return res.status(400).json({ error: "Failed to verify" })
    }
    // send message to user
    res.send({ message: "User verified successfully." })
}

// resend verification
exports.resendVerification = async (req, res) => {
    // check if email is registered or not
    let user = await UserModel.findOne({ email: req.body.email })
    if (!user) {
        return res.status(400).json({ error: "Email not registered." })
    }
    if (user.isVerified) {
        return res.status(400).json({ error: "User already verified" })
    }
    // generate token
    let tokenToSend = await TokenModel.create({
        user: user._id,
        token: crypto.randomBytes(16).toString('hex')
    })
    if (!tokenToSend) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    // send in email
    const URL = `http://localhost:5000/verify/${tokenToSend.token}`
    emailSender({
        from: `noreply@something.com`,
        to: user.email,
        subject: `Verification email`,
        text: `Click on the following link or copy paste it in browser to verify your account.${URL}`,
        html: `<a href = '${URL}'><button>Verify</button></a>`
    })
    // send message to user
    res.send({ message: "Verification link has been sent to your email." })
}


// forget password
exports.forgetPassword = async (req, res) => {
    // check if email is registered or not
    let user = await UserModel.findOne({ email: req.body.email })
    if (!user) {
        return res.status(400).json({ error: "Email not registered." })
    }
    // generate password reset token
    let tokenToSend = await TokenModel.create({
        user: user._id,
        token: crypto.randomBytes(24).toString('hex')
    })
    if (!tokenToSend) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    // send password reset link in email
    const URL = `http://localhost:5000/resetpassword/${tokenToSend.token}`
    emailSender({
        from: `noreply@something.com`,
        to: user.email,
        subject: "Password reset link",
        text: `Click the button, or copy paste the link in browser to reset your password. ${URL}`,
        html: `<a href='${URL}'><button>Reset Password</button></a>`
    })
    // send msg to user
    res.send({ message: 'Password reset link has been sent to your email.' })
}
// reset password
exports.resetPassword = async (req, res) => {
    // check if token is valid or not
    let tokenToVerify = await TokenModel.findOne({ token: req.params.token })
    if (!tokenToVerify) {
        return res.status(400).json({ error: "Invalid token or token may have expired" })
    }
    // find user
    let user = await UserModel.findById(tokenToVerify.user)
    if (!user) {
        return res.status(400).json({ error: "User not found" })
    }
    // hash password
    let saltRounds = 10
    let salt = await bcrypt.genSalt(saltRounds)
    let hashedPassword = await bcrypt.hash(req.body.password, salt)
    // update password
    user.password = hashedPassword
    user = await user.save()
    if (!user) {
        return res.status(400).json({ error: "Something went wrong." })
    }
    // send message to user
    res.send({ message: "Password reset successful." })
}

// login
exports.login = async (req, res) => {
    const { email, password } = req.body
    // check if email is registered or not
    let user = await UserModel.findOne({ email })
    if (!user) {
        return res.status(400).json({ error: "Email not registered" })
    }
    // check if password is valid or not
    let passwordMatch = await bcrypt.compare(password, user.password)
    if (!passwordMatch) {
        return res.status(401).json({ error: "Email and Password do not match." })
    }
    // check if user is verified or not
    if (!user.isVerified) {
        return res.status(400).json({ error: "User not verified." })
    }
    // generate login token
    let token = jwt.sign({ _id: user._id, email, username: user.username, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })
    if (!token) {
        return res.status(400).json({ error: "Something went wrong." })
    }
    // send token to user
    // send message to user
    res.send({ token, user: { _id: user._id, username: user.username, email, role: user.role }, message: "Logged in successfully." })
}

// get users list

exports.getUsersList = async (req, res) => {
    let users = await UserModel.find()
    if (!users) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    res.send(users)
}

// get user details

// update user

// delete user

// verify user by admin
exports.verifyByAdmin = async (req, res) => {
    let user = await UserModel.findById(req.params.id)
    if (!user) {
        return res.status(400).json({ error: "User not found" })
    }
    if (user.isVerified) {
        return res.status(400).json({ error: "user already verified" })
    }
    user.isVerified = true
    user = await user.save()
    if (!user) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    res.send({ message: "User verified", success: true })
}

// change user role 
exports.updateRole = async (req, res) => {
    // let user = await UserModel.findById(req.params.id)
    // if (!user) {
    //     return res.status(400).json({ error: "User not found." })
    // }
    // // toggle role
    // // user.role = user.role == 1 ? 0 : 1; 
    // user.role = req.body.role
    // user = await user.save()
console.log(req.body, req.params)
    let user = await UserModel.findByIdAndUpdate(req.params.id, {
        role: req.body.role
    }, {new: true})

    if(!user){
        return res.status(400).json({error:"Something went wrong"})
    }
    res.send({message: "ROLE UPDATED"})

}