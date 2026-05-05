const multer = require('multer')
const fs = require('fs')   //file system
const path = require('path')

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dest = 'public/uploads'

        if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true })
        }

        cb(null, dest)
    },
    filename: function (req, file, cb) {
        // apple.jpeg
        const extname = path.extname(file.originalname) //.jpeg
        const basename = path.basename(file.originalname, extname) //apple
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)

        const final_name = file.fieldname + '-' + basename + '-' + uniqueSuffix + extname
        cb(null, final_name)
        // product_image-apple-234323432343-123456789.jpeg
    }
})

const fileFilter = (req, file, cb) => {
    if(!file.originalname.match(/(.)(jpg|JPG|jpeg|JPEG|png|PNG|webp|WEBP)$/)){
        cb(new Error("FIle format incorrect", false))
    }
    cb(null, true)
}

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 2*1024*1024 //2Mb
    },
    fileFilter: fileFilter 
})

module.exports = upload