const CryptoJS = require("crypto-js");
var db = require("../../utils/connection");
const saveAccessToken = (accessToken, userID, cbFunc) => {
  const saveTokenQuery = `INSERT INTO auth_token (access_token,user_id) VALUES ("${accessToken}",${userID})`;

  db.query(saveTokenQuery, (error, result, fields) => {
    cbFunc(false, result ? result[0] : null);
  });
};

const getUserIDFromBearerToken = (bearerToken, cbFunc) => {
  const getUserIDQuery = `SELECT * FROM auth_token WHERE access_token = '${bearerToken}';`;

  db.query(getUserIDQuery, (error, result, fields) => {
    
    cbFunc(false, result ? result[0] : null);
  });
};

exports.saveAccessToken = saveAccessToken;
exports.getUserIDFromBearerToken = getUserIDFromBearerToken;
