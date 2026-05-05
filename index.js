const express = require('express')
const morgan = require('morgan')
require('dotenv').config()
require('./db/connection')
const cors = require('cors')

const app = express()
const testRoutes = require('./routes/testRoutes')
const CategoryRoutes = require('./routes/categoryRoutes')
const ProductRoutes = require('./routes/productRoutes')
const UserRoutes = require('./routes/userRoutes')
const OrderRoutes = require('./routes/orderRoute')
const PaymentRoutes = require('./routes/paymentRoutes')

// middleware
app.use(morgan('dev'))
app.use(express.json())
// cross origin resource sharing
app.use(cors())



// endpoints/routes
app.use(testRoutes)
app.use('/api/category', CategoryRoutes)
app.use('/api/products', ProductRoutes)
app.use('/api/user', UserRoutes)
app.use('/api/order', OrderRoutes)
app.use('/api/payment', PaymentRoutes)

app.use('/api/public/uploads', express.static('public/uploads'))

const port = process.env.PORT

app.listen(port, () => {
    console.log("Server started successfully at port: ", port)
})