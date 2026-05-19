const mysql = require("mysql");
const config = require('../config')
let blockchain_db_back_office_user;
try {

  blockchain_db_back_office_user = mysql.createConnection({
    host: config.mysqlHost,
    user: config.blockchainBackofficeUser,
    password: config.blockchainBackofficePassword,
    database: config.blockchainBackofficeDatabase,
    port: config.mysqlPort,
    ssl: false,
    multipleStatements: true,
  });
  blockchain_db_back_office_user.connect(function (err) {
    if (!err) {
      console.log("Blockchain Database with back office user is connected...");
    } else {
      console.log("Error connecting in Blockchain database with back office user...");
     // throw err;
    }
  });
} catch (e) {
  console.log("Error connecting in Blockchain database with back office user...", e);
}

module.exports = blockchain_db_back_office_user;
