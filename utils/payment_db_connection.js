const mysql = require("mysql");
const config = require('../config');

let paymentdbconnection;
try {
  paymentdbconnection = mysql.createConnection({
    host: config.mysqlHost,
    user: config.paymentUser,
    password: config.paymentPassword,
    database: config.paymentDatabase,
    port: config.mysqlPort,
    ssl: false,
    multipleStatements: true,
  });
  paymentdbconnection.connect(function (err) {
    if (!err) {
      console.log("Payment Database is connected ...");
    } else {
      console.log("Error connecting in Payment database ...");
     // throw err;
    }
  });

} catch (e) {
  console.log("Error connecting in Payment database ...", e);
}

module.exports = paymentdbconnection;
