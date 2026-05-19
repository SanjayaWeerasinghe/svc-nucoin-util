const docQueries = require('../services/kycDocQueries');
var formidable = require('formidable');
const fs = require('fs');
var path = require('path')
var sizeOf = require('image-size');
var config = require('../config')
var crypto = require('crypto');
const mkdirp = require('mkdirp');
const AWS = require('aws-sdk');

var s3 = require('s3');

const awsS3 = new AWS.S3({ endpoint: process.env.S3_ENDPOINT, s3ForcePathStyle: true });

module.exports.getObject = ({ Key }) => {
  return awsS3.getObject({ Bucket: process.env.AWS_S3_BUCKET_NAME, Key });
}

var client = s3.createClient({
  maxAsyncS3: 20,     // this is the default
  s3RetryCount: 3,    // this is the default
  s3RetryDelay: 1000, // this is the default
  multipartUploadThreshold: 20971520, // this is the default (20 MB)
  multipartUploadSize: 15728640, // this is the default (15 MB)
  s3Options: {
    accessKeyId: config.s3.accessKeyId,
    secretAccessKey: config.s3.secretAccessKey,
    endpoint: process.env.S3_ENDPOINT,
    s3ForcePathStyle: true,
  },
});

// File upload
exports.upload = async (db, req, res) => {

    //parse form data and form files
    var form = new formidable.IncomingForm();
    form.parse(req, function (err, fields, files) {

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
      switch(documentType) {
          case "passport":
              if(validDocument == "true"){
                filePath = config.documentPaths.valid.passportDir;
              }else if(validDocument == "false"){
                filePath = config.documentPaths.invalid.passportDir;
              }else if(validDocument == "wrong"){
                filePath = config.documentPaths.valid.wrongPassportDir;
              }else if(validDocument == "temp"){
                filePath = config.tempDocumentsDir;
              }
          break;
          case "driver_license":
              if(validDocument == "true"){
                filePath = config.documentPaths.valid.driverLicenseDir;
              }else if(validDocument == "false"){
                filePath = config.documentPaths.invalid.driverLicenseDir;
              }else if(validDocument == "wrong"){
                filePath = config.documentPaths.valid.wrongDriverLicenseDir;
              }else if(validDocument == "temp"){
                filePath = config.tempDocumentsDir;
              }
          break;
          case "photo_id":
              if(validDocument == "true"){
                filePath = config.documentPaths.valid.photoIdDir;
              }else if(validDocument == "false"){
                filePath = config.documentPaths.invalid.photoIdDir;
              }else if(validDocument == "wrong"){
                filePath = config.documentPaths.valid.wrongPhotoIdDir;
              }else if(validDocument == "temp"){
                filePath = config.tempDocumentsDir;
              }
          break;
          case "selfie":
              if(validDocument == "true"){
                filePath = config.documentPaths.valid.selfieDir;
              }else if(validDocument == "false"){
                filePath = config.documentPaths.invalid.selfieDir;
              }else if(validDocument == "wrong"){
                filePath = config.documentPaths.valid.wrongSelfieDir;
              }else if(validDocument == "temp"){
                filePath = config.tempDocumentsDir;
              }
          break;
          case "none_photo_id":
              if(validDocument == "true"){
                filePath = config.documentPaths.valid.nonePhotoIdDir;
              }else if(validDocument == "false"){
                filePath = config.documentPaths.invalid.nonePhotoIdDir;
              }else if(validDocument == "wrong"){
                filePath = config.documentPaths.valid.wrongNonePhotoIdDir;
              }else if(validDocument == "temp"){
                filePath = config.tempDocumentsDir;
              }
          break;
        default:
          filePath = config.defaultDir;
        }

        //upload file
        var oldpath = files.file.path;

        if(!fs.existsSync(filePath)) fs.mkdirSync(filePath, { recursive: true });

        let newfilename = filePath + getFileName(files , fields);

        // Read the file
        fs.readFile(oldpath, function (err, data) {
              if (err) throw err;
              // Write the file
              fs.writeFile(newfilename, data, function (err) {
                  if(err){
                      return res.status(400).send({
                          success: false,
                          message: `Could not store the filepath :${err}`
                      });
                    }else{
                        var dimensions = sizeOf(newfilename); // replace with your image
                        if(validDocument == "true"){
                            res.status(200).send({
                              success : true,
                              message: "Uploaded the file successfully",
                              filepath : newfilename,
                              dimensions : dimensions
                            });
                        }else{
                            var fileDbObj = {
                                "user_name" : fields.email,
                                "doc_type": fields.doc_type,
                                "issue_type" : fields.doc_type,
                                "document_file_path" : JSON.stringify({"path" : newfilename}),
                                "create_time" : new Date()
                            };
                            //insert file path into database
                            db.query(docQueries.insertDocument, fileDbObj , function(err , result){
                                if(err){
                                    return res.status(500).send({
                                        success : false,
                                        message: `Could not store the filepath in db:${err}`,
                                    });
                                }else{

                                   //return file path
                                    res.status(200).send({
                                      success : true,
                                      message: "Uploaded the file successfully",
                                      filepath : newfilename,
                                      dimensions : dimensions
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
exports.s3UploadWithEncryption = async (db, req, res) => {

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
      switch(documentType) {
          case "passport":
              if(validDocument == "true"){
                filePath = config.documentPaths.valid.passportDir;
              }else if(validDocument == "false"){
                filePath = config.documentPaths.invalid.passportDir;
              }else if(validDocument == "wrong"){
                filePath = config.documentPaths.valid.wrongPassportDir;
              }else if(validDocument == "temp"){
                filePath = config.tempDocumentsDir;
              }
          break;
          case "driver_license":
              if(validDocument == "true"){
                filePath = config.documentPaths.valid.driverLicenseDir;
              }else if(validDocument == "false"){
                filePath = config.documentPaths.invalid.driverLicenseDir;
              }else if(validDocument == "wrong"){
                filePath = config.documentPaths.valid.wrongDriverLicenseDir;
              }else if(validDocument == "temp"){
                filePath = config.tempDocumentsDir;
              }
          break;
          case "photo_id":
              if(validDocument == "true"){
                filePath = config.documentPaths.valid.photoIdDir;
              }else if(validDocument == "false"){
                filePath = config.documentPaths.invalid.photoIdDir;
              }else if(validDocument == "wrong"){
                filePath = config.documentPaths.valid.wrongPhotoIdDir;
              }else if(validDocument == "temp"){
                filePath = config.tempDocumentsDir;
              }
          break;
          case "selfie":
            console.log('Inside pick selfie path block');
              if(validDocument == "true"){
                console.log('Inside pick selfie valid path block');
                filePath = config.documentPaths.valid.selfieDir;
              }else if(validDocument == "false"){
                console.log('Inside pick selfie invalid path block');
                filePath = config.documentPaths.invalid.selfieDir;
              }else if(validDocument == "wrong"){
                console.log('Inside pick selfie wrong path block');
                filePath = config.documentPaths.valid.wrongSelfieDir;
              }else if(validDocument == "temp"){
                console.log('Inside pick selfie temp path block');
                filePath = config.tempDocumentsDir;
              }
            console.log('file-path picked', filePath);
          break;
          case "none_photo_id":
              if(validDocument == "true"){
                filePath = config.documentPaths.valid.nonePhotoIdDir;
              }else if(validDocument == "false"){
                filePath = config.documentPaths.invalid.nonePhotoIdDir;
              }else if(validDocument == "wrong"){
                filePath = config.documentPaths.valid.wrongNonePhotoIdDir;
              }else if(validDocument == "temp"){
                filePath = config.tempDocumentsDir;
              }
          break;
        default:
          console.log('inside default pick path block')
          filePath = config.defaultDir;
          console.log('default path picked', filePath);
        }

        //upload file
        // Old path is the path of file from which it will be read and new file will be created for s3 upload
        var oldpath = files.file.path;


        const fileName = getFileName(files , fields);

        // newfilename will be used to create s3 file path later on when uploading file to s3
        let newfilename = filePath + fileName;

        if(!fs.existsSync(filePath)) fs.mkdirSync(filePath, { recursive: true });

        // tempFilePath will be used to temporarily create file on local storage and then deleted when s3 upload is done
        const tempFilePath = `${config.defaultDir}${fileName}`;

        // If temp dir path doesn't exist, create it otherwise write stream with throw an error.
        const newDir = mkdirp.sync(`${config.defaultDir}`)

        //var key = '14189dc35ae35e75ff31d7502e245cd9bc7803838fbfd5c773cdcd79b8a28bbd';
        var cipher = crypto.createCipher('aes-256-cbc', "d87um10d0z15dewwvx8g5tkedqfd6f65bl49gil2s6w9c3pbtqdtvol1zm0xnlv8");
        var input = fs.createReadStream(oldpath);

        var output = fs.createWriteStream(tempFilePath);

        input.on('error', err => {
          if (err) {
            console.log('read stream error', err)
            return res.status(400).send({
              success: false,
              message: `Could not read file from the filepath :${err}`
            });
          }
        })

        input.pipe(cipher).pipe(output);

        output.on('error', err => {
          if (err) {
            console.log('write stream error', err)
            return res.status(400).send({
              success: false,
              message: `Could not store the filepath :${err}`
            });
          }
        })

        output.on('finish', function(err) {
          if(err){
            return res.status(400).send({
                success: false,
                message: `Could not store the filepath :${err}`
            });
          }else{
              console.log('before preparing path before', newfilename)
              var s3destinationLocation = newfilename.replace('/home/','');
              //upload file to s3 bucket
              console.log('s3destinationLocation' , s3destinationLocation);
              var params = {
                localFile: tempFilePath,

                s3Params: {
                  Bucket: config.s3.bucketName,
                  Key: s3destinationLocation, //destination path
                },
              };
              var uploader = client.uploadFile(params);
              uploader.on('error', function(err) {
                return res.status(500).send({
                      success : false,
                      message: "unable to upload:"+err.stack,
                  });
              });

              uploader.on('progress', function() {
                // console.log("progress", uploader.progressMd5Amount,
                // uploader.progressAmount, uploader.progressTotal);
              });

              uploader.on('end', function() {
                console.log('before unlinking file');
                fs.unlink(tempFilePath, function (err) {
                  if (err) {
                    console.log('in err block of file unlinking');
                  }
                  console.log("done uploading");
                  // var dimensions = sizeOf(oldpath); // replace with your image
                  if(validDocument == "true"){

                      res.status(200).send({
                        success : true,
                        message: "Uploaded the file successfully on S3 bucket",
                        filepath : s3destinationLocation,
                        // dimensions : dimensions
                      });
                  } else if (validDocument == "wrong" || validDocument == "false"){
                      var fileDbObj = {
                          "user_name" : fields.email,
                          "doc_type": fields.doc_type,
                          "issue_type" : fields.doc_type,
                          "document_file_path" : JSON.stringify({"path" : newfilename}),
                          "create_time" : new Date()
                      };
                      //insert file path into database
                      db.query(docQueries.insertDocument, fileDbObj , function(err , result){
                          if(err){
                              return res.status(500).send({
                                  success : false,
                                  message: `Could not store the filepath in db:${err}`,
                              });
                          }else{
                             //return file path
                              res.status(200).send({
                                success : true,
                                message: "Uploaded the file successfully",
                                filepath : s3destinationLocation,
                                // dimensions : dimensions
                              });
                          }
                      });
                      // in case when valid document flag is temp
                  } else {
                    res.status(200).send({
                      success : true,
                      message: "Uploaded the file successfully on S3 bucket",
                      filepath : s3destinationLocation,
                      // dimensions : dimensions
                    });
                  }

                });

              });
          }
        });
    });
}

// File upload with encryption (AES-256)
exports.s3DecryptFile = async (db, req, res) => {

    //parse form data and form files
    console.log("--------------inside s3-decrypt-file api--------------")

    console.log(req.body);
    //var form = new formidable.IncomingForm();
    //form.parse(req, function (err, fields, files) {

      console.log("----------------Post Parameters below----------------")
      //console.log(fields);
      if (!req.body.email) {
          return res.status(400).send({
              success: false,
              msg: "email required"
          });
      }

      if (!req.body.encrypted_path) {
          return res.status(400).send({
              success: false,
              msg: "encrypted_path is required"
          });
      }
      var encryptedS3Path = req.body.encrypted_path;

      //download encrypted file from s3 bucket
      var localFileWithEncryption = "/home/"+encryptedS3Path;
      var decryptedPath = removeEncExtension(req.body.encrypted_path)
      var localFileWithDecryption = "/home/"+decryptedPath;

      var params = {
        localFile: localFileWithEncryption,
        s3Params: {
          Bucket: config.s3.bucketName,
          Key: encryptedS3Path,
        },
      };

      console.log('BEFORE CHECKING IF PATH IS WRITEABLE OR NOT')
      try {
        console.log('INSIDE CHECKING IF PATH IS WRITEABLE OR NOT')
        fs.accessSync(localFileWithEncryption, fs.constants.W_OK);
        console.log('AFTER INSIDE CHECKING IF PATH IS WRITEABLE OR NOT')
      } catch (e) {
        console.log('cant write to this location', e);
      }
      console.log('AFTER CHECKING IF PATH IS WRITEABLE OR NOT')

      var downloader = client.downloadFile(params);
      downloader.on('error', function(err) {
        console.error("unable to download:", err.stack);
      });
      downloader.on('progress', function() {
        console.log("progress", downloader.progressAmount, downloader.progressTotal);
      });

      downloader.on('end', function() {
        console.log("done downloading");
        var cipher = crypto.createDecipher('aes-256-cbc', "d87um10d0z15dewwvx8g5tkedqfd6f65bl49gil2s6w9c3pbtqdtvol1zm0xnlv8");
        var input = fs.createReadStream(localFileWithEncryption);
        var output = fs.createWriteStream(localFileWithDecryption);

        input.pipe(cipher).pipe(output);

        output.on('finish', function(err) {
           if(err){
              return res.status(400).send({
                  success: false,
                  message: `Could not store the filepath :${err}`
              });
            }else{
                var dimensions = sizeOf(localFileWithDecryption);
                var file_base64 = base64Encode(localFileWithDecryption);

                //Delete the file after decryption
                console.log('localFileWithDecryption exists:', fs.existsSync(localFileWithDecryption))
                console.log('localFileWithEncryption exists:', fs.existsSync(localFileWithEncryption))
                fs.unlink(localFileWithDecryption, function (err) {
                  if (err) {
                    console.log('in error block of unlinking localFileWithDecryption file');
                  }
                  fs.unlink(localFileWithEncryption, function (err) {
                    if (err){
                      console.log('in error block of unlinking localFileWithEncryption file');
                      return res.status(400).send({
                          success: false,
                          message: `Could not delete decrypted file :${err}`
                      });
                    }
                    res.status(200).send({
                      success : true,
                      message: "File Decrypted Successfully",
                      file_base64 : file_base64,
                      dimensions : dimensions
                    });
                  });
                });
            }
        });
      });
    //});

    // res.status(200).send({
    //   success : true,
    //   message: "Not going inside form.parse"
    // });
}

// download s3 file
exports.downloadS3File = async (req, res) => {
  let { filePath } = req.params;

  if (!filePath) {
    return res.status(400).send({
      success: false,
      msg: "File path (filePath) is required",
    });
  }

  filePath = decodeURIComponent(filePath);


  try {
    const localFile = `./download/${filePath}`;

    const params = {
      localFile: localFile,
      s3Params: {
        Bucket: config.s3.bucketName,
        Key: filePath,
      },
    };

    const downloader = client.downloadFile(params);

    downloader.on('error', err => {
      console.log('err', err);
      console.log(`err downloading ${filePath}`);
      return res.status(200).send({
        success: false,
        fileNotFound: true,
        msg: 'File not found'
      })
    })

    downloader.on('end', () => {
      console.log(`Done downloading ${filePath}`)
      const decipher = crypto.createDecipher('aes-256-cbc', "d87um10d0z15dewwvx8g5tkedqfd6f65bl49gil2s6w9c3pbtqdtvol1zm0xnlv8");
      const input = fs.createReadStream(localFile)
      input.pipe(decipher).pipe(res)

      input.on('close', () => {
        console.log('Inside fo close event');
        fs.unlink(localFile, () => {
          console.log(`Deleted ${localFile}`);
        })
      })
    })
  } catch (e) {
    return res.status(500).send({
      success: false,
      msg: "Unable to download file. Please check server logs",
    });
  }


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

    await db.query(docQueries.getKycProgress , user_name, async function (error, results) {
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
                data : results
            });
        } else {
              return res.status(200).send({
                  success: false,
                  msg: "No Data Found",
                  data : []
              });
        }
    });
}

// function to get unique filename
function getFileName(files , fields){
  var oldpath = files.file.path;
  let email = fields.email;
  let filteredEmail = email.replace("@", "_");
  let documentType = '';
  if(fields.valid_document == "true"){
    documentType = fields.doc_type;
  }else if(fields.valid_document == "false"){
    documentType = fields.doc_type+"_inv";
  }else if(fields.valid_document == "wrong"){
    documentType = fields.doc_type+"_wrong";
  }else if(fields.valid_document == "temp"){
    documentType = fields.doc_type+"_temp";
  }
  let oldExtension = path.extname(files.file.name);
  let newExtension = '.enc';
  let date = new Date();
  let dateString = date.getFullYear()+('0' + (date.getMonth()+1)).slice(-2)+('0' + date.getDate()).slice(-2)+"_"+('0' + date.getHours()).slice(-2)+('0' + date.getMinutes()).slice(-2)+('0' + date.getSeconds()).slice(-2);
  return documentType+"_"+filteredEmail+"_"+dateString+oldExtension+newExtension;
}


function base64Encode(file) {
  const bitmap = fs.readFileSync(file, { encoding: 'base64' });
  return bitmap;
}


function getFileExtensionFromEncryptedFilePath(filepath){
  var fileExt = filepath.split('.');
  return fileExt[fileExt.length-2];
}

function removeEncExtension(filepath){
  return filepath.replace(path.extname(filepath),'');
}
