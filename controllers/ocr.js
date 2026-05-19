const Tesseract = require('tesseract.js');
const fs = require("fs");

exports.detectText = async (req, res) => {

  try {
    Tesseract.recognize(
      `uploads/${req.file.filename}`,
      'eng',
    ).then(({data:{text}})=>{
      // fs.unlink(`uploads/${req.file.filename}`, () => {
      //   console.log('file deleted')
      // });
      console.log('text', text);
    }).catch(error => {
      fs.unlink(`uploads/${req.file.filename}`, () => {
        console.log('file deleted')
      });
      console.log('error1', error);
    });
  } catch (e) {
    console.log('error', e);
  }

  // const form = new formidable.IncomingForm();
  // form.parse(req,  (err, fields, files) => {
  //   if (!files.file) {
  //     return res.status(400).send({
  //       success: false,
  //       msg: "File required for detecting text",
  //     });
  //   }
  //   console.log('file', files.file);
  //   Tesseract.recognize(
  //     files.file,
  //     'eng',
  //   ).then(({data:{text}})=>{
  //     return res.status(200).send({
  //       success: true,
  //       file: files.file,
  //       text
  //     });
  //   })

    // return res.status(200).send({
    //   success: true,
    //   file: files.file
    // });
}