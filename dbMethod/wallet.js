
import constant from "../constants/constant";

//Get user by phone number

async function getCustomerWalletByUsername(db, tableName, key, value) {

    return new Promise(function (resolve, reject) {
        db.query(
            `select * from ${tableName} where ${key} = "${value}" AND wallet_status="Valid" ORDER BY create_time DESC`,
            function (error, result, fields) {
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

// store customer wallet
async function storeCustomerWallet(db, wallet) {
    console.log("wallet", wallet)
    return new Promise(function (resolve, reject) {
        db.query(
            `INSERT INTO ${constant.tableName.customer_wallet} (user_name, account_name, wallet_password, account_id, public_key, wallet_type, mintable_wallet, wallet_status,create_time) VALUES (
                '${wallet.user_name}','${wallet.account_name}' ,'${wallet.wallet_password}', 
                '${wallet.wallet_address}', '${wallet.public_key}', '${wallet.wallet_type}',
                '${wallet.mintable_wallet}', '${wallet.wallet_status}',
                '${wallet.create_time}'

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

async function getCustomerWalletByUsernameAndAccountID(db, username, accountID) {

    return new Promise(function (resolve, reject) {
        db.query(
            `select * from ${constant.tableName.customer_wallet} where user_name = "${username}" AND account_id="${accountID}"`,
            function (error, result, fields) {
                if (error) {
                    console.log("Error in getCustomerWalletByUsernameAndAccountID", error)
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}

async function updateWalletPassword(db, hash, username) {

    return new Promise(function (resolve, reject) {
        db.query(
            `UPDATE ${constant.tableName.customer_wallet} set wallet_password="${hash}" where user_name="${username}"`,

            function (error, result, fields) {
                if (error) {
                    console.log("Error in updateWalletPassword", error)
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}



async function addMintableWallet(db, walletAddress, category) {
    let value = 1
    if (category === "GOLD") {
        value = 2

    }
    else if (category = "SILVER") {
        value = 1

    }

    return new Promise(function (resolve, reject) {
        db.query(
            `UPDATE ${constant.tableName.customer_wallet} set mintable_wallet="${value}" where account_id="${walletAddress}"`,
            function (error, result, fields) {
                if (error) {
                    console.log("Error in updatePasswordByID", error)
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}

async function upldateMintableOnWalletRegisterRollback(db, walletAddress) {

    return new Promise(function (resolve, reject) {
        db.query(
            `UPDATE ${constant.tableName.customer_wallet} set mintable_wallet="${0}" where account_id="${walletAddress}"`,
            function (error, result, fields) {
                if (error) {
                    console.log("Error in upldateMintableOnWalletRegisterRollback", error)
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}


async function addAirdropWallet(db, walletAddress, username) {


    return new Promise(function (resolve, reject) {
        db.query(
            `UPDATE ${constant.tableName.customer_wallet} set airdrop_nominated_wallet="${1}" where account_id="${walletAddress}" AND user_name="${username}"`,
            function (error, result, fields) {
                if (error) {
                    console.log("Error in updatePasswordByID", error)
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}

async function updateUserAirdrop(db, username) {


    return new Promise(function (resolve, reject) {
        db.query(
            `UPDATE ${constant.tableName.users} set toggle_airdrop="${1}" where user_name="${username}"`,
            function (error, result, fields) {
                if (error) {
                    console.log("Error in updatePasswordByID", error)
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}

async function getInformationByUniqueId(db, tableName, key, value) {
    return new Promise(function (resolve, reject) {
        db.query(
            `select * from ${tableName} where ${key} = "${value}"`,
            function (error, result, fields) {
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

module.exports = {

    getCustomerWalletByUsername: getCustomerWalletByUsername,
    storeCustomerWallet: storeCustomerWallet,
    getCustomerWalletByUsernameAndAccountID: getCustomerWalletByUsernameAndAccountID,
    updateWalletPassword: updateWalletPassword,
    addMintableWallet: addMintableWallet,
    updateUserAirdrop: updateUserAirdrop,
    addAirdropWallet: addAirdropWallet,
    upldateMintableOnWalletRegisterRollback: upldateMintableOnWalletRegisterRollback,
    getInformationByUniqueId:getInformationByUniqueId
};