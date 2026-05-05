const router = require('express').Router()
const { addProduct, getAllProducts, getProductDetails, getProductsByCategory, updateProduct, deleteProduct, getFilteredProducts, getRelatedProducts } = require('../controller/productController')
const { isAdmin } = require('../middleware/auth')
const { productAddCheck, validationMethod, productUpdateCheck } = require('../middleware/validationScripts')
const upload = require('../utils/fileUpload')

router.post(`/addproduct`, isAdmin, upload.single('product_image'), productAddCheck, validationMethod,  addProduct)
router.get(`/getallproducts`, getAllProducts)
router.get(`/getproductdetails/:id`, getProductDetails)
router.get(`/getproductsbycategory/:categoryId`, getProductsByCategory)
router.put(`/updateproduct/:id`, isAdmin, upload.single('product_image'),productUpdateCheck, validationMethod, updateProduct)
router.delete('/deleteproduct/:id', isAdmin, deleteProduct)

router.post(`/getfilteredproducts`, getFilteredProducts)
router.get(`/getrelatedproducts/:id`, getRelatedProducts)

module.exports = router