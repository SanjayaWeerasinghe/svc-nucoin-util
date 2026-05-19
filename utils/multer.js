
const path = require("path")
const fs = require("fs")
const mkdirp = require("mkdirp")
const multer = require("multer");



const storage = multer.diskStorage({
  destination:(req, file, cb)=>{
    cb(null,'./uploads/');
  },
  filename:(req, file, cb)=>{
    cb(null,file.originalname);
  }
});

const upload = multer({ storage: storage });

exports.uploadFile = upload;






const storage1 = multer.diskStorage({
	destination: async (req, file, cb) => {
		
		if (!fs.existsSync(`./uploads/kycDocuments`)) {
			await mkdirp.sync(`./uploads/kycDocuments`)
		}

		cb(null, `./uploads/kycDocuments`)
	},

	filename: (req, file, cb) => {
		return cb(null, `${file.fieldname}.png`)
	},
})

 const upload1 = multer({
	storage: storage1,
	limits: { fileSize: 2 * 1024 * 1024 },
	fileFilter: (req, file, cb) => {
		if (file.mimetype == "image/png" || file.mimetype == "image/jpg" || file.mimetype == "image/jpeg" || file.mimetype === "application/pdf") {
			cb(null, true)
		} else {
			return cb(null, false)
		}
	},
})
exports.uploadFile1 = upload1;