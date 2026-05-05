const CategoryModel = require('../models/categoryModel')

// non-default export
exports.addCategory = async (req, res) => {
    let categoryExists = await CategoryModel.findOne({ category_name: req.body.category_name })

    if (categoryExists) {
        return res.status(400).json({ error: "Category already exists." })
    }

    let categoryToAdd = await CategoryModel.create({
        category_name: req.body.category_name
    })
    if (!categoryToAdd) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    res.send({ category: categoryToAdd, success: true, message: "Category Added Successfully" })
}

// get all categories
exports.getAllCategories = async (req, res) => {
    let categories = await CategoryModel.find()
    if (!categories) {
        return res.status(400).json({ error: "Something went wrong" })
    }
    res.send({ categories })
}

// get category details
exports.getCategoryDetails = async (req, res) => {
    let category = await CategoryModel.findById(req.params.id)
    if (!category) {
        return res.status(400).json({ error: "Category Not found" })
    }
    res.send({ category })
}

// update category
exports.updateCategory = async (req, res) => {
    try{
        let categoryToUpdate = await CategoryModel.findByIdAndUpdate(req.params.id, {
            category_name: req.body.category_name
        }, { new: true })
        if (!categoryToUpdate) {
            return res.status(400).json({ error: "Something went wrong" })
        }
        res.send({ category: categoryToUpdate, success: true })
    }
    catch(error){
        res.status(500).json({error: error.message})
    }
}

// delete category
// exports.deleteCategory = async (req, res) => {
//     try{
//         let categoryToDelete = await CategoryModel.findByIdAndDelete(req.params.id)
//         if (!categoryToDelete) {
//             return res.status(400).json({ error: "Category not found" })
//         }
//         res.send({ message: "Category deleted Successfully", deleted: categoryToDelete })
//     }
//     catch(error){
//         res.status(500).json({error: error.message})
//     }
// }

exports.deleteCategory = (req, res) => {
    CategoryModel.findByIdAndDelete(req.params.id)
        .then((categoryToDelete) => {
            if (!categoryToDelete) {
                return res.status(400).json({ error: "Category not found" })
            }
            res.send({message: "Category deleted Successfully", deleted: categoryToDelete})
        })
        .catch(error => res.status(500).json({error: error.message}))
}





// CRUD operations
// Create - Modelname.create(Obj)
// Retrieve/Read
// Update
// Delete

/*
 request/req : 
    to get data from user/frontend

    req.body -> value is passed using body of a form
    req.params -> value is passed using url
        eg: facebook.com/username
        req.params.username = username
    req.query -> value is passed using url, using variable in the frontend
        eg: google.com/search?q="apple"
        req.query.q = "apple"
*/

/*
response/res -> to send data to frontend
    res.send(data) -> data can be text, object, json, ...
    res.json(data) -> data must be a json object
*/

/*
Model.find() - returns all data in database
Model.findById(id) - returns an object with given id
Model.findOne(filterObj) - returns an object that matches filterObj
Model.find(filterObj) - returns all data that matches filterObj
Model.findOne() - returns first data in the database collection
*/