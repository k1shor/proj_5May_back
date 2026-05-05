const { placeOrder, getAllOrders, getOrderDetails, getOrderByUser, updateOrder, deleteOrder } = require('../controller/orderController')
const { isAdmin } = require('../middleware/auth')

const router = require('express').Router()

router.post(`/placeorder`, placeOrder)
router.get(`/getallorders`, isAdmin, getAllOrders)
router.get(`/getorderdetails/:id`, getOrderDetails)
router.get('/getallordersbyuser/:id', getOrderByUser)
router.put(`/updateorder/:id`, updateOrder)
router.delete(`/deleteorder/:id`, deleteOrder)


module.exports = router