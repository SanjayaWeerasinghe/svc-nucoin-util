const mysql = require("mysql");
const config = require('../config')
try {
    console.log("Kyc db",
        config.mysqlHost,
        config.kycUser,
        config.kycPassword,
        config.kycDatabase,
        config.mysqlPort)

    var connection = mysql.createConnection({
        host: config.mysqlHost,
        user: config.kycUser,
        password: config.kycPassword,
        database: config.kycDatabase,
        port: config.mysqlPort,
        ssl: false
    });
    connection.connect(function (err) {
        if (!err) {
            console.log("KYC Database is connected ... nn");
        } else {
            console.log("Error connecting in KYC database ... nn");
            throw err;
        }
    });

} catch (e) {
    console.log("Error connecting in KYc database ... nn", e);
}

module.exports = connection;