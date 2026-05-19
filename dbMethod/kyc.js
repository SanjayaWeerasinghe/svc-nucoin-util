import constant from "../constants/constant";

//Get user by phone number

async function getInformationByUniqueId(db, tableName, key, value) {




    return new Promise(function (resolve, reject) {
        db.query(
            `select * from ${tableName} where ${key} = "${value}"`,
            function (error, result, fields) {
                console.log("result", result)
                if (error) {
                    console.log("Error in getInformationByUniqueId", error)
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}


async function storeCustomerAddress(db, userAddress) {
    console.log("userAddress", userAddress)
    return new Promise(function (resolve, reject) {
        db.query(
            `INSERT INTO ${constant.tableName.customer_address} (user_name,address_line1, address_line2, city_town_suburb, state_province,post_code, country, address_type,create_time) VALUES (
                '${userAddress.username}','${userAddress.address_line1}','${userAddress.address_line2}' ,'${userAddress.city_town_suburb}', 
                '${userAddress.state_province}','${userAddress.post_code}', '${userAddress.country}',
                '${userAddress.address_type}',
                '${userAddress.create_time}'
                
                )`,
            function (error, result, fields) {
                if (error) {
                    console.log("Error in inserUser", error)

                    resolve(error.sqlMessage);
                    return;
                }
                resolve(result);
            }
        );
    });
}

async function insertCustomerAddressTOHistory(db, userAddress) {
    console.log("userAddress", userAddress)
    return new Promise(function (resolve, reject) {
        db.query(
            `INSERT INTO ${constant.tableName.customer_address_history_log} (user_name,address_line1, address_line2, city_town_suburb, state_province,post_code, country, address_type,create_time) VALUES (
                '${userAddress.username}','${userAddress.address_line1}','${userAddress.address_line2}' ,'${userAddress.city_town_suburb}', 
                '${userAddress.state_province}','${userAddress.post_code}', '${userAddress.country}',
                '${userAddress.address_type}',
                '${userAddress.create_time}'
                
                )`,
            function (error, result, fields) {
                if (error) {
                    console.log("Error in inserUser", error)

                    resolve(error.sqlMessage);
                    return;
                }
                resolve(result);
            }
        );
    });
}







module.exports = {

    getInformationByUniqueId: getInformationByUniqueId,
    storeCustomerAddress: storeCustomerAddress,
    insertCustomerAddressTOHistory: insertCustomerAddressTOHistory

};