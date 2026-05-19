import constant from "../constants/constant";

async function insertCardDetails(db, data) {
    return new Promise(function (resolve, reject) {
        db.query(
            `insert into product_sell_record set ?`, data,
            function (error, result, fields) {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}

async function getCategoryListing(db) {
    return new Promise(function (resolve, reject) {
        db.query(
            `select category from product_sell_detail group by category`,
            function (error, result, fields) {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}

async function getCustomerPaymentCard(db, username) {
    return new Promise(function (resolve, reject) {
        db.query(
            `select * from customer_payment_card where user_name = ?`, [ username ],
            function (error, result, fields) {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(result[0]);
            }
        );
    });
}

async function getProductDetailList(db) {
    return new Promise(function (resolve, reject) {
        db.query(
            `select id, item_name as title, category, description, item_sell_price as price, resource_url, create_time, update_time from product_sell_detail`,
            function (error, result, fields) {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}

async function getProductDetailListByCategory(db, category) {
    return new Promise(function (resolve, reject) {
        db.query(
            `select id, item_name as title, category, description, item_sell_price as price, resource_url, create_time, update_time from product_sell_detail where category = ?`, [ category ],
            function (error, result, fields) {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}

async function getUserProfileName(db, userName) {
    return new Promise(function (resolve, reject) {
        db.query(
            `select first_name, middle_name, last_name from users where user_name = ?`, [userName],
            function (error, result, fields) {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(result.length > 0 ? result[0] : null);
            }
        );
    });
}

async function getPurchaserProfileByUserName(db, userName) {
    return new Promise(function (resolve, reject) {
        db.query(
            `select * from customer_payment_card where user_name = ?`, [userName],
            function (error, result, fields) {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(result.length > 0 ? result[0] : null);
            }
        );
    });
}

async function getBankAccountDetails(db) {
    return new Promise(function (resolve, reject) {
        db.query(
            `select * from bank_account_details`,
            function (error, result, fields) {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}
async function getAccountDetails(db) {
    return new Promise(function (resolve, reject) {
        db.query(
            `select * from account_type_detail`,
            function (error, result, fields) {
                if (error) {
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

async function getPlatformEmail(db, category) {

    return new Promise(function (resolve, reject) {
        db.query(
            `select email,email_subject from email_recipients where email_category in ('${category}') and status = 'ACTIVE' AND platform_source = 'NUCOIN'`,
            function (error, result, fields) {
                if (error) {
                    console.log("error", error)
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}



async function getEmailMessages(db, usedBy, category) {

    return new Promise(function (resolve, reject) {
        db.query(
            `select * from email_message where used_by = "${usedBy}" AND message_category="${category}" `,
            function (error, result, fields) {

                if (error) {
                    console.log("error is", getEmailMessages);
                    reject(error);
                    return;
                }
                resolve(result);
            }
        );
    });
}



module.exports = {
    getInformationByUniqueId: getInformationByUniqueId,
    getEmailMessages: getEmailMessages,
    getPlatformEmail: getPlatformEmail,
    getBankAccountDetails,
    getAccountDetails,
    getPurchaserProfileByUserName,
    getUserProfileName,
    getProductDetailList,
    getProductDetailListByCategory,
    getCategoryListing,
    getCustomerPaymentCard,
    insertCardDetails
};