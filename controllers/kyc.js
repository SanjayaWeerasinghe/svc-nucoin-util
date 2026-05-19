const moment = require('moment');
const kycQueries = require('../services/kycDocQueries');

exports.getKycProgressWithImages = async (customerDb, db, req, res) => {

  const { username } = req.params;

  if (!username) {
    return res.status(400).send({
      success: false,
      msg: "Username required",
    });
  }

  try {
    await db.query(
      kycQueries.getKycDocsPath,
      [username, username, username, username],
      (err, kycDocs) => {
        if (err) {
          console.log('err', err)
          console.log('docs', kycDocs)
          return res.status(400).send({
            success: false,
            msg: "Unable to fetch KYC docs",
            err
          });
        }

        if (!(kycDocs && Array.isArray(kycDocs) && kycDocs.length > 0)) {
          return res.status(400).send({
            success: false,
            msg: "Unable to fetch KYC docs",
            err: kycDocs
          });
        }

        kycDocs = kycDocs.map(doc => {
          let currentPath = JSON.parse(doc.document_file_path).path;

          if (!currentPath) {
            return { ...doc }
          }

          if (currentPath.startsWith('/home/')) {
            currentPath = currentPath.replace('/home/', '')
          }

          let extension = currentPath.replace('.enc', '');
          extension = extension.split('.').reverse()[0];

          return {
            ...doc,
            formattedPath: currentPath,
            extension
          }
        });

        return res.status(200).send({
          success: true,
          msg: 'File paths fetched successfully',
          docs: kycDocs
        })
      }
    );
  } catch (e) {
    console.log('exception', e);
    return res.status(500).send({
      success: false,
      msg: "Unable to get KYC status",
      err: e
    });
  }
};

exports.getInvalidKYCDocs = async (db, req, res) => {
  const { username } = req.params;

  if (!username) {
    return res.status(400).send({
      success: false,
      msg: 'Username is required'
    });
  }

  try {
    await db.query(
      kycQueries.getInvalidKYCDocs,
      [username, username, username, username],
      (err, docs) => {
        if (err) {
          return res.status(400).send({
            success: false,
            msg: 'Unable to get invalid kyc docs of user',
            err
          });
        }

        if (!(docs && Array.isArray(docs) && docs.length > 0)) {
          return res.status(400).send({
            success: false,
            msg: "Unable to fetch KYC docs",
            err: docs
          });
        }

        let invalidDocs = [];
        invalidDocs = docs.map(doc => {
          let currentPath = JSON.parse(doc.document_file_path).path;

          if (!currentPath) {
            return { ...doc }
          }

          if (currentPath.startsWith('/home/')) {
            currentPath = currentPath.replace('/home/', '')
          }

          let extension = currentPath.replace('.enc', '');
          extension = extension.split('.').reverse()[0];

          return {
            ...doc,
            formattedPath: currentPath,
            extension
          }
        });


        return res.status(200).send({
          success: true,
          msg: 'File paths fetched successfully',
          docs: invalidDocs
        })
      }
    )
  } catch (e) {
    return res.status(500).send({
      success: false,
      msg: 'Catch block of kyc invalid docs',
    })
  }
}

exports.saveValidPassport = async (db ,req, res) => {

  const {
    username,
    passportNationality,
    passportNumber,
    passportSurname,
    passportGivenNames,
    passportDOB,
    passportCitizenNumber,
    passportPlaceOfBirth,
    passportFatherName,
    passportGender,
    passportIssuanceDate,
    passportExpiryDate,
    documentFilePath,
  } = req.body;

  if (!username) {
    return res.status(400).send({
      success: false,
      message: 'Username is required',
    });
  }

  if (!passportNationality) {
    return res.status(400).send({
      success: false,
      message: 'Passport nationality is required',
    });
  }

  if (!passportNumber) {
    return res.status(400).send({
      success: false,
      message: 'Passport Number is required',
    });
  }

  if (!passportSurname) {
    return res.status(400).send({
      success: false,
      message: 'Passport Surname is required',
    });
  }

  if (!passportGivenNames) {
    return res.status(400).send({
      success: false,
      message: 'Passport Given Names are required',
    });
  }

  if (!passportDOB) {
    return res.status(400).send({
      success: false,
      message: 'Passport Date of birth required',
    });
  }

  if (!moment(passportDOB, 'YYYY-MM-DD', true).isValid()) {
    return res.status(400).send({
      success: false,
      message: 'Passport date of birth must be in YYYY-MM-DD format',
    });
  }

  if (!passportCitizenNumber) {
    return res.status(400).send({
      success: false,
      message: 'Passport Citizen number is required',
    });
  }

  if (!passportPlaceOfBirth) {
    return res.status(400).send({
      success: false,
      message: 'Passport place of birth is required',
    });
  }

  if (!passportFatherName) {
    return res.status(400).send({
      success: false,
      message: 'Passport father name is required',
    });
  }

  if (!passportGender) {
    return res.status(400).send({
      success: false,
      message: 'Passport gender is required',
    });
  }

  if (!passportIssuanceDate) {
    return res.status(400).send({
      success: false,
      message: 'Passport issuance date is required',
    });
  }

  if (!moment(passportIssuanceDate, 'YYYY-MM-DD', true).isValid()) {
    return res.status(400).send({
      success: false,
      message: 'Passport date of issuance must be in YYYY-MM-DD format',
    });
  }

  if (!passportExpiryDate) {
    return res.status(400).send({
      success: false,
      message: 'Passport expiry date is required',
    });
  }

  if (!moment(passportExpiryDate, 'YYYY-MM-DD', true).isValid()) {
    return res.status(400).send({
      success: false,
      message: 'Passport date of expiry must be in YYYY-MM-DD format',
    });
  }


  if (!documentFilePath) {
    return res.status(400).send({
      success: false,
      message: 'Document file path is required',
    });
  }

  try {
    await db.query(
      kycQueries.saveValidPassport,
      [
        username,
        passportNationality,
        passportNumber,
        passportSurname,
        passportGivenNames,
        passportDOB,
        passportCitizenNumber,
        passportPlaceOfBirth,
        passportFatherName,
        passportGender,
        passportIssuanceDate,
        passportExpiryDate,
        moment().format('YYYY-MM-DD HH:mm:ss'),
        JSON.stringify(documentFilePath),
      ],
      (err, result) => {
        if (err) {
          return res.status(400).send({
            success: false,
            msg: 'Unable to save valid passport',
            error: err,
          });
        }

        return res.status(200).send({
          success: true,
          msg: 'Passport saved successfully',
        });
      }
    )
  } catch (e) {
    return res.status(400).send({
      success: false,
      message: 'Unable to save valid passport',
      error: e
    });
  }

}

exports.saveValidLicense = async (db, req, res) => {
  const {
    username,
    driverLicenseName,
    driverLicenseCardNumber,
    driverLicenseNumber,
    driverLicenseAddress,
    driverLicenseDOB,
    driverLicenseExpiry,
    documentFilePath,
  } = req.body;

  if (!username) {
    return res.status(400).send({
      success: false,
      message: 'Username is required',
    });
  }

  if (!driverLicenseName) {
    return res.status(400).send({
      success: false,
      message: 'Driver License name is required',
    });
  }

  if (!driverLicenseCardNumber) {
    return res.status(400).send({
      success: false,
      message: 'Driving License card number is required',
    });
  }

  if (!driverLicenseNumber) {
    return res.status(400).send({
      success: false,
      message: 'Driving License number is required',
    });
  }

  if (!driverLicenseAddress) {
    return res.status(400).send({
      success: false,
      message: 'Driving License address is required',
    });
  }

  if (!driverLicenseDOB) {
    return res.status(400).send({
      success: false,
      message: 'Driving License Date of birth is required',
    });
  }

  if (!moment(driverLicenseDOB, 'YYYY-MM-DD', true).isValid()) {
    return res.status(400).send({
      success: false,
      message: 'Driving License Date of birth must be in YYYY-MM-DD format',
    });
  }

  if (!driverLicenseExpiry) {
    return res.status(400).send({
      success: false,
      message: 'Driving License expiry is required',
    });
  }

  if (!moment(driverLicenseExpiry, 'YYYY-MM-DD', true).isValid()) {
    return res.status(400).send({
      success: false,
      message: 'Driving License Date of expiry must be in YYYY-MM-DD format',
    });
  }

  if (!documentFilePath) {
    return res.status(400).send({
      success: false,
      message: 'Document file path is required',
    });
  }

  try {
    await db.query(
      kycQueries.saveValidLicense,
      [
        username,
        driverLicenseName,
        driverLicenseCardNumber,
        driverLicenseNumber,
        driverLicenseAddress,
        driverLicenseDOB,
        driverLicenseExpiry,
        moment().format('YYYY-MM-DD HH:mm:ss'),
        JSON.stringify(documentFilePath),
      ],
      (err, result) => {
        if (err) {
          return res.status(400).send({
            success: false,
            msg: 'Unable to save valid license',
            error: err,
          });
        }

        return res.status(200).send({
          success: true,
          msg: 'License saved successfully',
        });
      }
    )
  } catch (e) {
    return res.status(400).send({
      success: false,
      message: 'Unable to save valid License',
      error: e
    });
  }
}

exports.saveValidPhotoId = async (db, req, res) => {
  const {
    username,
    photoIdName,
    photoIdFamilyName,
    photoIdCardNumber,
    photoIdAddress,
    photoIdExpiryDate,
    photoIdDOB,
    documentFilePath,
  } = req.body;

  if (!username) {
    return res.status(400).send({
      success: false,
      message: 'Username is required',
    });
  }

  if (!photoIdName) {
    return res.status(400).send({
      success: false,
      message: 'Photo Id name is required',
    });
  }

  if (!photoIdFamilyName) {
    return res.status(400).send({
      success: false,
      message: 'Photo Id family name is required',
    });
  }

  if (!photoIdCardNumber) {
    return res.status(400).send({
      success: false,
      message: 'Photo Id card number is required',
    });
  }

  if (!photoIdAddress) {
    return res.status(400).send({
      success: false,
      message: 'Photo Id address is required',
    });
  }

  if (!photoIdDOB) {
    return res.status(400).send({
      success: false,
      message: 'Photo Id Date of birth is required',
    });
  }

  if (!moment(photoIdDOB, 'YYYY-MM-DD', true).isValid()) {
    return res.status(400).send({
      success: false,
      message: 'Photo ID date of birth must be in YYYY-MM-DD format',
    });
  }

  if (!photoIdExpiryDate) {
    return res.status(400).send({
      success: false,
      message: 'Photo Id expiry is required',
    });
  }

  if (!moment(photoIdExpiryDate, 'YYYY-MM-DD', true).isValid()) {
    return res.status(400).send({
      success: false,
      message: 'Photo ID date of expiry must be in YYYY-MM-DD format',
    });
  }

  if (!documentFilePath) {
    return res.status(400).send({
      success: false,
      message: 'Document file path is required',
    });
  }

  try {
    await db.query(
      kycQueries.saveValidPhotoId,
      [
        username,
        photoIdName,
        photoIdFamilyName,
        photoIdCardNumber,
        photoIdAddress,
        photoIdDOB,
        photoIdExpiryDate,
        moment().format('YYYY-MM-DD HH:mm:ss'),
        JSON.stringify(documentFilePath),
      ],
      (err, result) => {
        if (err) {
          return res.status(400).send({
            success: false,
            msg: 'Unable to save valid Photo Id',
            error: err,
          });
        }

        return res.status(200).send({
          success: true,
          msg: 'Photo Id saved successfully',
        });
      }
    )
  } catch (e) {
    return res.status(400).send({
      success: false,
      message: 'Unable to save valid Photo Id',
      error: e
    });
  }
}

exports.saveValidSelfie = async (db, req, res) => {
  const {
    username,
    documentFilePath
  } = req.body;

  if (!username) {
    return res.status(400).send({
      success: false,
      message: 'Username is required',
    });
  }

  if (!documentFilePath) {
    return res.status(400).send({
      success: false,
      message: 'Document file path is required',
    });
  }

  try {
    await db.query(
      kycQueries.saveValidSelfie,
      [
        username,
        moment().format('YYYY-MM-DD HH:mm:ss'),
        JSON.stringify(documentFilePath),
      ],
      (err, result) => {
        if (err) {
          return res.status(400).send({
            success: false,
            msg: 'Unable to save valid selfie',
            error: err,
          });
        }

        return res.status(200).send({
          success: true,
          msg: 'Selfie saved successfully',
        });
      }
    )
  } catch (e) {
    return res.status(400).send({
      success: false,
      message: 'Unable to save valid selfie',
      error: e
    });
  }
}

exports.manuallyCompleteKYC = async (db, req, res) => {
  const { username, updateableDocs } = req.body;

  if (!username) {
    return res.status(400).send({
      success: false,
      msg: 'Username required'
    })
  }

  if (!updateableDocs) {
    return res.status(400).send({
      success: false,
      msg: 'Update able docs required'
    })
  }

  // if (!Array.isArray(updateableDocs)) {
  //   return res.status(400).send({
  //     success: false,
  //     msg: 'Update able docs must be array'
  //   })
  // }

  const timestamp = moment().format('YYYY-MM-DD HH:mm:ss');

  try {
    const valuesToUpdate = {
      user_name: username,
      create_time: timestamp,
      update_time: timestamp,
      c_local_time: timestamp,
      u_local_time: timestamp,
      kyc_status: 1
    };

    const keys = Object.keys(updateableDocs)

    if (keys.includes('passport')) {
      valuesToUpdate['passport_doc_loaded'] = 1;
      valuesToUpdate['passport_doc_validated'] = 1;
      valuesToUpdate['photo_matching_1'] = 'Passport X Selfie = Valid';
      valuesToUpdate['text_matching_1'] = 'Passport X Form = Valid';
      valuesToUpdate['passport_channel_source'] = 'ADMIN';
      valuesToUpdate['passport_channel_method'] = updateableDocs.passport.verifiedByWhom;
    }

    if (keys.includes('driving_license')) {
      valuesToUpdate['driver_lic_doc_loaded'] = 1;
      valuesToUpdate['driver_lic_doc_validated'] = 1;
      valuesToUpdate['photo_matching_2'] = 'Driver Lic X Selfie = Valid';
      valuesToUpdate['text_matching_2'] = 'Driver Lic X Form = Valid';
      valuesToUpdate['driver_lic_channel_source'] = 'ADMIN';
      valuesToUpdate['driver_lic_channel_method'] = updateableDocs.driving_license.verifiedByWhom;
    }

    if (keys.includes('photoid')) {
      valuesToUpdate['photo_id_doc_loaded'] = 1;
      valuesToUpdate['photo_id_doc_validated'] = 1;
      valuesToUpdate['photo_id_channel_source'] = 'ADMIN';
      valuesToUpdate['photo_id_channel_method'] = updateableDocs.photoid.verifiedByWhom;
    }

    if (keys.includes('selfie')) {
      valuesToUpdate['selfie_doc_loaded'] = 1;
      valuesToUpdate['selfie_doc_validated'] = 1;
      valuesToUpdate['selfie_doc_channel_source'] = 'ADMIN';
      valuesToUpdate['selfie_doc_channel_method'] = updateableDocs.selfie.verifiedByWhom;
    }

    const valuesInCaseOfDuplication = JSON.parse(JSON.stringify(valuesToUpdate));
    delete valuesInCaseOfDuplication.user_name;
    delete valuesInCaseOfDuplication.create_time;
    delete valuesInCaseOfDuplication.c_local_time;

    db.query(
      kycQueries.updateKYCProgress,
      [valuesToUpdate, valuesInCaseOfDuplication],
      (err, results) => {
        if (err) {
          console.log('err', err)
          console.log('results', results)
          return res.status(400).send({
            success: false,
            msg: "Unable to complete KYC manually",
            err
          });
        }

        

        return res.status(200).send({
          success: true,
          msg: 'KYC completed manually'
        });
      }
    );




  } catch (e) {
    console.log('[manuallyCompleteKYC]', e);
  }
}