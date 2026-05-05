const { processPayment } = require('../controller/paymentController')
const router = require('express').Router()

router.post(`/create-checkout-session`, processPayment);

module.exports = router