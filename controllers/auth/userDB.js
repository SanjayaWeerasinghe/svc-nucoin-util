const CryptoJS = require("crypto-js");
var db = require("../../utils/connection");
const getUser = (username, password, cbFunc) => {
  console.log("username here", username, password);
  var shaPass = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);

  const getUserQuery = `SELECT * FROM users WHERE user_name = '${username}' AND password = '${shaPass}'`;

  db.query(getUserQuery, (error, result, fields) => {
  
    cbFunc(false, result ? result[0] : null);
  });
};

exports.getUser = getUser;
