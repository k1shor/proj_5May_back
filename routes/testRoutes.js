const express = require("express")
const { testFunction, greetings } = require("../controller/testController")
const router = express.Router()

router.get('/', testFunction)// http://localhost:5000
router.get('/hi', greetings)// http://localhost:5000/hi

module.exports = router