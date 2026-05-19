const mysql = require("mysql");
const config = require('../config')


try {

    var multiCoinDb = mysql.createConnection({
        host: config.mysqlHost,
        user: config.MULTICOIN_DB_USER,
        password: config.MULTICOIN_DB_PASSWORD,
        database: config.MULTICOIN_DB_DATABASE_NAME,
        port: config.mysqlPort,
        ssl: false


    });
    multiCoinDb.connect(function (err) {
        if (!err) {
            console.log("Multicoin database is connected ... nn");
        } else {

            console.log("Error connecting multicoin database ... nn");
            // throw err;
        }
    });

} catch (e) {
    console.log("Error connecting multicoin database ... nn", e);
}

module.exports = multiCoinDb;
