const ProductModel = require('../models/productModel')
const fs = require('fs')

// add new product
exports.addProduct = async (req, res) => {

    if (!req.file) {
        return res.status(400).json({ error: "File is required." })
    }

    let productToAdd = await ProductModel.create({
        product_name: req.body.product_name,
        product_price: req.body.product_price,
        product_description: req.body.product_description,
        count_in_stock: req.body.count_in_stock,
        category: req.body.category,
        product_image: req.file?.path
    })
    if (!productToAdd) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    res.send({ product: productToAdd, success: true, message: "Product added successfully." })
}

// get all products
exports.getAllProducts = async (req, res) => {
    let products = await ProductModel.find().populate('category')
    if (!products) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    res.send({ products: products, success: true })
    // res.send(products)
}


// get product details
exports.getProductDetails = async (req, res) => {
    let product = await ProductModel.findById(req.params.id).populate('category')
    if (!product) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    res.send({ product: product, success: true })
}

// get products by category
exports.getProductsByCategory = async (req, res) => {
    let products = await ProductModel.find({ category: req.params.categoryId }).populate('category')
    if (!products) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    console.log(products)
    res.send({ products, success: true, count: products.length })
}

// update product
// exports.updateProduct = async (req, res) => {
//     let productToUpdate = await ProductModel.findByIdAndUpdate(req.params.id, {
//         product_name: req.body.product_name,
//         product_price: req.body.product_price,
//         product_description: req.body.product_description,
//         count_in_stock: req.body.count_in_stock,
//         category: req.body.category,
//         rating: req.body.rating
//     }, {new: true})
//     if(!productToUpdate){
//         return res.status(400).json({error:"Something went wrong"})
//     }
//     res.send({product : productToUpdate, success: true, message: "Product updated successfully"})
// }

exports.updateProduct = async (req, res) => {
    let productToUpdate = await ProductModel.findById(req.params.id)
    const { product_name, product_price, product_description, count_in_stock, category, rating } = req.body

    if (req.file) {
        if (fs.existsSync(productToUpdate.product_image)) {
            fs.unlinkSync(productToUpdate.product_image)
        }
        productToUpdate.product_image = req.file.path
    }

    productToUpdate.product_name = product_name ? product_name : productToUpdate.product_name
    productToUpdate.product_price = product_price ? product_price : productToUpdate.product_price
    productToUpdate.product_description = product_description ? product_description : productToUpdate.product_description
    productToUpdate.count_in_stock = count_in_stock ? count_in_stock : productToUpdate.count_in_stock
    productToUpdate.category = category ? category : productToUpdate.category
    productToUpdate.rating = rating ? rating : productToUpdate.rating

    productToUpdate = await productToUpdate.save()

    if (!productToUpdate) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    res.send({ product: productToUpdate, success: true, message: "Product updated successfully" })
}

// delete product
exports.deleteProduct = (req, res) => {
    ProductModel.findByIdAndDelete(req.params.id)
        .then(deleted => {
            if (!deleted) {
                return res.status(400).json({ error: "Product not found" })
            }
            if (fs.existsSync(deleted.product_image)) {
                fs.unlinkSync(deleted.product_image)
            }
            res.send({ deleted, message: "Product deleted successfully", success: true })
        })
        .catch(error => res.status(500).json({ error: error.message }))
}

// get filtered products
exports.getFilteredProducts = async (req, res) => {
    let filter = {}
    let filters = req.body
    // filters = {
    //     "category": [
    //         "69bbba2c66626c77169f3bff",
    //         "69c2544610661f9897efe123"
    //     ],
    //         "product_price": [
    //             1000,
    //             9999
    //         ]
    // }
    for (var key in filters) {
        if(filters[key].length >0 ){
            if(key == 'category'){
                filter['category'] = filters['category']
            }
            else{
                filter['product_price'] = {
                    '$gte' : filters['product_price'][0],
                    '$lte' : filters['product_price'][1]
                }
            }
        }
    }

    let products = await ProductModel.find(filter).populate('category')
    if(!products){
        return res.status(400).json({error:"Something went wrong"})
    }
    res.send({filteredProducts: products})
}

exports.getRelatedProducts = async (req, res) => {
    let product = await ProductModel.findById(req.params.id)
    if(!product){
        return res.status(400).json({error:"Something went wrong"})
    }
    let relatedProducts = await ProductModel.find({
        category: product.category,
        _id: { '$ne' : product._id}
    })
    if(!relatedProducts){
        return res.status(400).json({error:"Something went wrong"})
    }
    res.send({products: relatedProducts})
}