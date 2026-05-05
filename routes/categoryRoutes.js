const express = require('express')
const router = express.Router()
const { addCategory, getAllCategories, getCategoryDetails, updateCategory, deleteCategory } = require('../controller/categoryController')
const { categoryCheck, validationMethod } = require('../middleware/validationScripts')
const { isLoggedIn, isAdmin } = require('../middleware/auth')

router.post(`/addcategory`, isAdmin, categoryCheck, validationMethod,  addCategory)
router.get(`/getallcategories`, getAllCategories)
// router.get(`/getcategorydetails`, getCategoryDetails)
router.get(`/getcategorydetails/:id`, getCategoryDetails)
router.put(`/updatecategory/:id`, isAdmin, categoryCheck, validationMethod, updateCategory)
router.delete('/deletecategory/:id', isAdmin, deleteCategory)

module.exports = router
// default export
