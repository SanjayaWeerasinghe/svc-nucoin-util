const jwt = require('jsonwebtoken')
const config = require('../config')

const verifyAdmin = (req, res, next) => {
  // next();
  // return;

  console.log('Inside verifyAdmin middleware');
  console.log('otherAdminTokenSecretKey', config.otherAdminTokenSecretKey);
  console.log('otherAdminToken2SecretKey', config.otherAdminToken2SecretKey);
  console.log('adminTokenSecretKey', config.adminTokenSecretKey);

  // Check if otherToken is present then check that and allow api hit (this is for other admins)
  const otherToken = req.headers.othertoken;
  console.log("otherToken", otherToken)
  let isOtherTokenVerified = false;

  if (otherToken && otherToken !== 'null') {
    jwt.verify(otherToken, config.otherAdminTokenSecretKey, err => {
      if (err) {
        return res.status(403).send({
          success: false,
          msg: 'You are not authorized to do this operation'
        });
      }

      next();
      isOtherTokenVerified = true;
    });
  }

  // if not verified, check adminToken presence and verification (this is for main admin)
  if (isOtherTokenVerified) {
    return;
  }

  // Check if otherToken is present then check that and allow api hit (this is for other admins)
  const otherToken2 = req.headers.othertoken2;
  let isOtherToken2Verified = false;

  if (otherToken2 && otherToken2 !== 'null') {
    jwt.verify(otherToken2, config.otherAdminToken2SecretKey, err => {
      if (err) {
        return res.status(403).send({
          success: false,
          msg: 'You are not authorized to do this operation'
        });
      }

      next();
      isOtherToken2Verified = true;
    });
  }

  // if not verified, check adminToken presence and verification (this is for main admin)
  if (isOtherToken2Verified) {
    return;
  }

  const token = req.headers.admintoken;

  if (!token) {
    return res.status(403).send({
      success: false,
      msg: 'You are not authorized to do this operation'
    })
  }

  jwt.verify(token, config.adminTokenSecretKey, err => {
    console.log('Inside admin token verify block');
    // User not verified
    if (err) {
      console.log('Inside admin token verification fail block');
      return res.status(403).send({
        success: false,
        msg: 'You are not authorized to do this operation'
      })
    }

    // User verified
    next()
  })
};

module.exports = verifyAdmin;