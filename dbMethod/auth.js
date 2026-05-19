import constant from "../constants/constant";

//Get user by phone number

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

async function deleteInformationByUniqueId(db, tableName, key, value) {

    return new Promise(function (resolve, reject) {
        db.query(
            `delete from ${tableName} where ${key} = "${value}"`,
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

async function updatePasswordByID(db, hash, userID) {
    

    return new Promise(function (resolve, reject) {
        db.query(
            `UPDATE ${constant.tableName.users} set password="${hash}",token=0 where id="${userID}"`,
            //`UPDATE users set password="${hash}"  where id = "${userID}"`,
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

async function inserUser(db, user) {
    return new Promise(function (resolve, reject) {
        db.query(
            `INSERT INTO ${constant.tableName.users} (user_name, first_name, last_name, email, gender, middle_name, mobile_number, password,isVerified,token,forgot,account_status,country_name,date_of_birth) VALUES (
                '${user.user_name}','${user.first_name}' ,'${user.last_name}', 
                '${user.email}', '${user.gender}', '${user.middle_name}',
                '${user.mobile_number}', '${user.password}',
                '${user.isVerified}',
                '${user.token}',
                '${false}',
                'Incomplete',
              
                '${user.country_name}',
                '${user.age}'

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

export async function storeReferralTransaction(db, newUser, referralUserID) {

    return new Promise(function (resolve, reject) {
        db.query(`insert into referral_transaction (referral_user, reference_id) values ('${newUser}', '${referralUserID}');
      `, function (error, result, fields) {
            if (error) {
                console.log("Error in storeReferralTransaction", error)
                reject(error)
                return
            }
            resolve(result)
        })
    })
}


async function getUserByUsernameAndPassword(db, username, hash) {

    return new Promise(function (resolve, reject) {
        db.query(
            `select * from users where user_name = "${username}" AND password="${hash}"`,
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

async function updateUserOnLoginToggleOtpOn(db, token, otp_create_time, userID) {

    return new Promise(function (resolve, reject) {
        db.query(
            `UPDATE users set token="${token}" where id = "${userID}"`,
            function (error, result, fields) {
                if (error) {
                    console.log("Error in updateUserOnLoginToggleOtpOn", error)
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}

// get user by otp code against phone number


async function getUserAgainstPhoneAndOtpCode(db, otpCode, authValue) {

    return new Promise(function (resolve, reject) {
        db.query(
            `SELECT * FROM ${constant.tableName.users} WHERE token = "${otpCode}" AND mobile_number="${authValue}"`,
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

async function verifiedAccount(db, userID) {


    return new Promise(function (resolve, reject) {
        db.query(
            `UPDATE ${constant.tableName.users} set token=0,isVerified=1 where id = ${userID}`,
            function (error, result, fields) {
                if (error) {
                    console.log("Error in verifiedAccount", error)
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}

async function getUserByPhoneAndEmail(db, email, mobileNumber) {

    return new Promise(function (resolve, reject) {
        db.query(
            `SELECT * FROM ${constant.tableName.users} WHERE email = "${email}" AND mobile_number="${mobileNumber}"`,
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
    inserUser: inserUser,
    getInformationByUniqueId: getInformationByUniqueId,
    deleteInformationByUniqueId: deleteInformationByUniqueId,
    storeReferralTransaction: storeReferralTransaction,
    getUserByUsernameAndPassword: getUserByUsernameAndPassword,
    updateUserOnLoginToggleOtpOn: updateUserOnLoginToggleOtpOn,
    getUserAgainstPhoneAndOtpCode: getUserAgainstPhoneAndOtpCode,
    verifiedAccount: verifiedAccount,
    getUserByPhoneAndEmail: getUserByPhoneAndEmail,
    updatePasswordByID: updatePasswordByID


};