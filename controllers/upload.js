const docQueries = require('../services/kycDocQueries');
var formidable = require('formidable');
var fs = require('fs');
var path = require('path')
var sizeOf = require('image-size');
var config = require('../config')
var crypto = require('crypto');


// File upload
exports.upload = async (db, req, res) => {

  console.log('upload api req body', req.body)

  //parse form data and form files
  var form = new formidable.IncomingForm();
  form.parse(req, function (err, fields, files) {

    console.log('upload api payload fields', fields)

    if (!files.file) {
      return res.status(400).send({
        success: false,
        msg: "file required"
      });
    }

    if (!fields.email) {
      return res.status(400).send({
        success: false,
        msg: "email required"
      });
    }

    if (!fields.doc_type) {
      return res.status(400).send({
        success: false,
        msg: "doc_type is required"
      });
    }

    if (!fields.valid_document) {
      return res.status(400).send({
        success: false,
        msg: "valid_document flag is required"
      });
    }

    var documentType = fields.doc_type;
    var validDocument = fields.valid_document;
    var filePath = '';

    console.log('document-info', {
      documentType,
      validDocument
    })

    
    //choose upload location based on document type
    switch (documentType) {
    
      case "passport":
        if (validDocument == "true") {
          console.log("i am hrrrrr on")
          console.log("i am hrrrrr", config.documentPaths.valid.passportDir)
          filePath = config.documentPaths.valid.passportDir;
        } else if (validDocument == "false") {
          filePath = config.documentPaths.invalid.passportDir;
        } else if (validDocument == "wrong") {
          filePath = config.documentPaths.valid.wrongPassportDir;
        } else if (validDocument == "temp") {
          filePath = config.tempDocumentsDir;
        }
        break;
      case "driver_license":
        if (validDocument == "true") {
          filePath = config.documentPaths.valid.driverLicenseDir;
        } else if (validDocument == "false") {
          filePath = config.documentPaths.invalid.driverLicenseDir;
        } else if (validDocument == "wrong") {
          filePath = config.documentPaths.valid.wrongDriverLicenseDir;
        } else if (validDocument == "temp") {
          filePath = config.tempDocumentsDir;
        }
        break;
      case "photo_id":
        if (validDocument == "true") {
          filePath = config.documentPaths.valid.photoIdDir;
        } else if (validDocument == "false") {
          filePath = config.documentPaths.invalid.photoIdDir;
        } else if (validDocument == "wrong") {
          filePath = config.documentPaths.valid.wrongPhotoIdDir;
        } else if (validDocument == "temp") {
          filePath = config.tempDocumentsDir;
        }
        break;
      case "selfie":
        console.log('DOC-TYPE-SELFIE', documentType)
        console.log('is valid?', validDocument)
        if (validDocument == "true") {
          filePath = config.documentPaths.valid.selfieDir;
        } else if (validDocument == "false") {
          filePath = config.documentPaths.invalid.selfieDir;
        } else if (validDocument == "wrong") {
          filePath = config.documentPaths.valid.wrongSelfieDir;
        } else if (validDocument == "temp") {
          filePath = config.tempDocumentsDir;
        }
        console.log('file path', filePath);
        break;
      case "none_photo_id":
        if (validDocument == "true") {
          filePath = config.documentPaths.valid.nonePhotoIdDir;
        } else if (validDocument == "false") {
          filePath = config.documentPaths.invalid.nonePhotoIdDir;
        } else if (validDocument == "wrong") {
          filePath = config.documentPaths.valid.wrongNonePhotoIdDir;
        } else if (validDocument == "temp") {
          filePath = config.tempDocumentsDir;
        }
        break;
      default:
        console.log('no path found')
        filePath = config.defaultDir;
        console.log('default file path', filePath)
    }

    //upload file
    var oldpath = files.file.path;

    if(!fs.existsSync(filePath)) fs.mkdirSync(filePath, { recursive: true });

    let newfilename = filePath + getFileName(files, fields);

    // Read the file
    fs.readFile(oldpath, function (err, data) {
      console.log('old file path', oldpath)
      if (err) throw err;

      console.log('file read success')
      // Write the file
      fs.writeFile(newfilename, data, function (err) {
        console.log('new file path', newfilename);
        if (err) {
          return res.status(400).send({
            success: false,
            message: `Could not store the filepath :${err}`
          });
        } else {
          console.log('new file write success');
          var dimensions = sizeOf(newfilename); // replace with your image
          if (validDocument == "true") {
            res.status(200).send({
              success: true,
              message: "Uploaded the file successfully",
              filepath: newfilename,
              dimensions: dimensions
            });
          } else {
            var fileDbObj = {
              "user_name": fields.email,
              "doc_type": fields.doc_type,
              "issue_type": fields.doc_type,
              "document_file_path": JSON.stringify({ "path": newfilename }),
              "create_time": new Date()
            };
            //insert file path into database
            db.query(docQueries.insertDocument, fileDbObj, function (err, result) {
              if (err) {
                return res.status(500).send({
                  success: false,
                  message: `Could not store the filepath in db:${err}`,
                });
              } else {

                //return file path
                res.status(200).send({
                  success: true,
                  message: "Uploaded the file successfully",
                  filepath: newfilename,
                  dimensions: dimensions
                });
              }
            });
          }
        }
      });

      // Delete the file
      fs.unlink(oldpath, function (err) {
        if (err) throw err;
        //console.log('File deleted!');
      });
    });
  });
}

// File upload with encryption (AES-256)
exports.uploadWithEncryption = async (db, req, res) => {

  //parse form data and form files
  var form = new formidable.IncomingForm();
  form.parse(req, function (err, fields, files) {
    console.log(fields);
    if (!files.file) {
      return res.status(400).send({
        success: false,
        msg: "file required"
      });
    }

    if (!fields.email) {
      return res.status(400).send({
        success: false,
        msg: "email required"
      });
    }

    if (!fields.doc_type) {
      return res.status(400).send({
        success: false,
        msg: "doc_type is required"
      });
    }

    if (!fields.valid_document) {
      return res.status(400).send({
        success: false,
        msg: "valid_document flag is required"
      });
    }

    var documentType = fields.doc_type;
    var validDocument = fields.valid_document;
    var filePath = '';

    //choose upload location based on document type
    switch (documentType) {
      case "passport":
        if (validDocument == "true") {
          filePath = config.documentPaths.valid.passportDir;
        } else if (validDocument == "false") {
          filePath = config.documentPaths.invalid.passportDir;
        } else if (validDocument == "wrong") {
          filePath = config.documentPaths.valid.wrongPassportDir;
        } else if (validDocument == "temp") {
          filePath = config.tempDocumentsDir;
        }
        break;
      case "driver_license":
        if (validDocument == "true") {
          filePath = config.documentPaths.valid.driverLicenseDir;
        } else if (validDocument == "false") {
          filePath = config.documentPaths.invalid.driverLicenseDir;
        } else if (validDocument == "wrong") {
          filePath = config.documentPaths.valid.wrongDriverLicenseDir;
        } else if (validDocument == "temp") {
          filePath = config.tempDocumentsDir;
        }
        break;
      case "photo_id":
        if (validDocument == "true") {
          filePath = config.documentPaths.valid.photoIdDir;
        } else if (validDocument == "false") {
          filePath = config.documentPaths.invalid.photoIdDir;
        } else if (validDocument == "wrong") {
          filePath = config.documentPaths.valid.wrongPhotoIdDir;
        } else if (validDocument == "temp") {
          filePath = config.tempDocumentsDir;
        }
        break;
      case "selfie":
        if (validDocument == "true") {
          filePath = config.documentPaths.valid.selfieDir;
        } else if (validDocument == "false") {
          filePath = config.documentPaths.invalid.selfieDir;
        } else if (validDocument == "wrong") {
          filePath = config.documentPaths.valid.wrongSelfieDir;
        } else if (validDocument == "temp") {
          filePath = config.tempDocumentsDir;
        }
        break;
      case "none_photo_id":
        if (validDocument == "true") {
          filePath = config.documentPaths.valid.nonePhotoIdDir;
        } else if (validDocument == "false") {
          filePath = config.documentPaths.invalid.nonePhotoIdDir;
        } else if (validDocument == "wrong") {
          filePath = config.documentPaths.valid.wrongNonePhotoIdDir;
        } else if (validDocument == "temp") {
          filePath = config.tempDocumentsDir;
        }
        break;
      default:
        filePath = config.defaultDir;
    }

    if(!fs.existsSync(filePath)) fs.mkdirSync(filePath, { recursive: true });

    //upload file
    var oldpath = files.file.path;
    let newfilename = filePath + getFileName(files, fields);
    //var key = '14189dc35ae35e75ff31d7502e245cd9bc7803838fbfd5c773cdcd79b8a28bbd';
    var cipher = crypto.createCipher('aes-256-cbc', "d87um10d0z15dewwvx8g5tkedqfd6f65bl49gil2s6w9c3pbtqdtvol1zm0xnlv8");
    var input = fs.createReadStream(oldpath);
    var output = fs.createWriteStream(newfilename);

    input.pipe(cipher).pipe(output);

    output.on('finish', function (err) {
      if (err) {
        return res.status(400).send({
          success: false,
          message: `Could not store the filepath :${err}`
        });
      } else {
        var dimensions = sizeOf(oldpath); // replace with your image
        if (validDocument == "true") {
          res.status(200).send({
            success: true,
            message: "Uploaded the file successfully",
            filepath: newfilename,
            dimensions: dimensions
          });
        } else {
          var fileDbObj = {
            "user_name": fields.email,
            "doc_type": fields.doc_type,
            "issue_type": fields.doc_type,
            "document_file_path": JSON.stringify({ "path": newfilename }),
            "create_time": new Date()
          };
          //insert file path into database
          db.query(docQueries.insertDocument, fileDbObj, function (err, result) {
            if (err) {
              return res.status(500).send({
                success: false,
                message: `Could not store the filepath in db:${err}`,
              });
            } else {
              //return file path
              res.status(200).send({
                success: true,
                message: "Uploaded the file successfully",
                filepath: newfilename,
                dimensions: dimensions
              });
            }
          });
        }
      }
    });
  });
}

// File upload with encryption (AES-256)
exports.decryptFile = async (db, req, res) => {

  //parse form data and form files
  var form = new formidable.IncomingForm();
  form.parse(req, function (err, fields, files) {

    if (!fields.email) {
      return res.status(400).send({
        success: false,
        msg: "email required"
      });
    }

    if (!fields.encrypted_path) {
      return res.status(400).send({
        success: false,
        msg: "encrypted_path is required"
      });
    }
    var encryptedPath = fields.encrypted_path;
    var decryptedPath = removeEncExtension(fields.encrypted_path)
    var cipher = crypto.createDecipher('aes-256-cbc', "d87um10d0z15dewwvx8g5tkedqfd6f65bl49gil2s6w9c3pbtqdtvol1zm0xnlv8");
    var input = fs.createReadStream(encryptedPath);
    var output = fs.createWriteStream(decryptedPath);

    input.pipe(cipher).pipe(output);

    output.on('finish', function (err) {
      if (err) {
        return res.status(400).send({
          success: false,
          message: `Could not store the filepath :${err}`
        });
      } else {
        var dimensions = sizeOf(decryptedPath);
        var file_base64 = base64Encode(decryptedPath);
        // Delete the file after decryption
        fs.unlink(decryptedPath, function (err) {
          if (err) {
            return res.status(400).send({
              success: false,
              message: `Could not delete decrypted file :${err}`
            });
          }
          res.status(200).send({
            success: true,
            message: "File Decrypted Successfully",
            file_base64: file_base64,
            dimensions: dimensions
          });
        });
      }
    });
  });
}

// Get Customer KYC form steps progress status
exports.checkKycProgress = async (db, req, res) => {

  var user_name = req.body.email;
  if (!user_name) {
    return res.status(400).send({
      success: false,
      msg: "user_name is required"
    });
  }

  await db.query(docQueries.getKycProgress, user_name, async function (error, results) {
    if (error) {
      return res.status(400).send({
        success: false,
        msg: "error occured",
        error
      });
    } else if (results.length > 0) {
      return res.status(200).send({
        success: true,
        msg: "kyc progress status",
        data: results
      });
    } else {
      return res.status(200).send({
        success: false,
        msg: "No Data Found",
        data: []
      });
    }
  });
}

// function to get unique filename
function getFileName(files, fields) {
  var oldpath = files.file.path;
  let email = fields.email;
  let filteredEmail = email.replace("@", "_");
  let documentType = '';
  if (fields.valid_document == "true") {
    documentType = fields.doc_type;
  } else if (fields.valid_document == "false") {
    documentType = fields.doc_type + "_inv";
  } else if (fields.valid_document == "wrong") {
    documentType = fields.doc_type + "_wrong";
  } else if (fields.valid_document == "temp") {
    documentType = fields.doc_type + "_temp";
  }
  let oldExtension = path.extname(files.file.name);
  let newExtension = '.enc';
  let date = new Date();
  let dateString = date.getFullYear() + ('0' + (date.getMonth() + 1)).slice(-2) + ('0' + date.getDate()).slice(-2) + "_" + ('0' + date.getHours()).slice(-2) + ('0' + date.getMinutes()).slice(-2) + ('0' + date.getSeconds()).slice(-2);
  return documentType + "_" + filteredEmail + "_" + dateString + oldExtension + newExtension;
}


function base64Encode(file) {
  const bitmap = fs.readFileSync(file, { encoding: 'base64' });
  return bitmap;
}


function getFileExtensionFromEncryptedFilePath(filepath) {
  var fileExt = filepath.split('.');
  return fileExt[fileExt.length - 2];
}

function removeEncExtension(filepath) {
  return filepath.replace(path.extname(filepath), '');
}