const jwt = require('jsonwebtoken')
const config = require('../config')

const verifyOtherAdmin = (req, res, next) => {
  const token = req.headers.othertoken;

  if (!token) {
    return res.status(403).send({
      success: false,
      msg: 'You are not authorized to do this operation'
    })
  }

  jwt.verify(token, config.otherAdminTokenSecretKey, err => {
    // User not verified
    if (err) {
      return res.status(403).send({
        success: false,
        msg: 'You are not authorized to do this operation'
      })
    }

    // User verified
    next()
  })
}

module.exports = verifyOtherAdmin;