const router = require('express').Router()
const { register, emailVerification, resendVerification, forgetPassword, resetPassword, login, getUsersList, verifyByAdmin, updateRole } = require('../controller/userController')
const { isAdmin } = require('../middleware/auth')
const { userRegisterCheck, validationMethod } = require('../middleware/validationScripts')


router.post(`/register`, userRegisterCheck, validationMethod, register)
router.get(`/verify/:token`, emailVerification)
router.post(`/resendverification`, resendVerification)
router.post(`/forgetpassword`, forgetPassword)
router.post(`/resetpassword/:token`, resetPassword)
router.post(`/login`, login)
router.get('/userslist', getUsersList)
router.get(`/verifybyadmin/:id`, isAdmin, verifyByAdmin)

router.patch(`/updaterole/:id`, isAdmin, updateRole)



module.exports = router