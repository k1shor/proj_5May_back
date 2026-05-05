const OrderItemsModel = require('../models/orderItemsModel')
const OrderModel = require("../models/orderModel")

// place order- 
/* { 
    orderItems: [{product, quantity}, {product, quantity}, {product, quantity}]
    user,
    street, alternate_street , ....., country, phone
}
*/
exports.placeOrder = async (req, res) => {
    let orderItemsIds = await Promise.all(
        req.body.orderItems.map(async (orderItem) => {
            let orderItemToAdd = await OrderItemsModel.create({
                product: orderItem.product,
                quantity: orderItem.quantity
            })
            if (!orderItemToAdd) {
                return res.status(400).json({ error: "Something went wrong." })
            }
            return orderItemToAdd._id
        })
    )
    // individual total
    let individual_total = await Promise.all(orderItemsIds.map(async (orderItemId) => {
        let orderItem = await OrderItemsModel.findById(orderItemId).populate('product')
        return Number(orderItem.product?.product_price * orderItem.quantity)
    }, 0))

    let total = individual_total.reduce((acc, curr) => {
        return acc + curr
    }, 0)

    let orderToPlace = await OrderModel.create({
        orderItems: orderItemsIds,
        total: total,
        user: req.body.user,
        street: req.body.street,
        alternate_street: req.body.alternate_street,
        city: req.body.city,
        postal_code: req.body.postal_code,
        state: req.body.state,
        country: req.body.country,
        phone: req.body.phone
    })

    if (!orderToPlace) {
        return res.status(400).json({ error: "Failed to place order" })
    }
    res.send({ message: "Order Placed Successfully.", order: orderToPlace })
}

// get all orders
exports.getAllOrders = async (req, res) => {
    let orders = await OrderModel.find()
        .populate({ path: 'orderItems', populate: { path: 'product', populate: 'category' } })
        .populate('user', 'username')
    if (!orders) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    res.send({ orders })
}
// get order details
exports.getOrderDetails = async (req, res) => {
    let order = await OrderModel.findById(req.params.id)
        .populate({ path: 'orderItems', select: '-createdAt -updatedAt', populate: { path: 'product', select: '-createdAt -updatedAt', populate: { path: 'category', select: 'category_name' } } })
        .populate({ path: 'user', select: 'username email' })
    if (!order) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    res.send({ order })
}
// get order by user
exports.getOrderByUser = async (req, res) => {
    let orders = await OrderModel.find({user: req.params.id})
        .populate({ path: 'orderItems', populate: { path: 'product', populate: 'category' } })
        .populate('user', 'username')
    if (!orders) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    res.send({ orders })
}

// updte order
exports.updateOrder = async (req, res) => {
    let orderToUpdate = await OrderModel.findByIdAndUpdate(req.params.id,{
        order_status: req.body.order_status
    }, {new: true})
    if(!orderToUpdate){
        return res.status(400).json({error:"Something went wrong"})
    }
    res.send({updatedOrder: orderToUpdate})
}

// delete order
exports.deleteOrder = (req, res) => {
    OrderModel.findByIdAndDelete(req.params.id)
    .then(deletedOrder => {
        if(!deletedOrder){
            return res.status(400).json({error:"Order not found"})
        }
        else{
            deletedOrder.orderItems.map(orderItemToRemove => {
                OrderItemsModel.findByIdAndDelete(orderItemToRemove)
                .then(deletedOrderItem=>{
                    if(!deletedOrderItem){
                        return res.status(400).json({error:"SOmething went wrong"})
                    }
                    console.log("Deleted: ", deletedOrderItem._id )
                })
            })
            res.send({message: "Order Deleted successfully", deleted: deletedOrder})
        }
    })
    .catch(error=> res.status(400).json({error: error.message}))
}

