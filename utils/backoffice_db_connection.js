const mysql = require("mysql");
const config = require('../config')
let back_office_db;
try {
  console.log("back office", config.mysqlHost,
    config.backofficeUser,
    config.backofficePassword,
    config.backofficeDatabase,
    config.mysqlPort,)

  back_office_db = mysql.createConnection({
    host: config.mysqlHost,
    user: config.backofficeUser,
    password: config.backofficePassword,
    database: config.backofficeDatabase,
    port: config.mysqlPort,
    ssl: false
  });
  
  back_office_db.connect(function (err) {
    if (!err) {
      console.log("Back office database is connected...");
    } else {
      console.log("Error connecting Back office database...");
      // throw err;
    }
  });
} catch (e) {
  console.log("Error connecting Back office database...", e);
}

module.exports = back_office_db;












