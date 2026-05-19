const bcrypt = require('bcryptjs');
const config = require('../config');
const emailUtility = require('../utils/emailUtility');
const utils = require('../utils/randomTokenUtility');
const authQueries = require('../services/authQueries');
const walletQueries = require('../services/walletQueries');
const SHA256 = require("crypto-js/sha256");



// Register new user
exports.register = async (
    db, req, res) => {
    var email = req.body.email;
    var fname = req.body.fname;
    var lname = req.body.lname;
    var mobileNumber = req.body.mobileNumber;
    var password = req.body.password;
    var middleName = ''
    try {
        if (!password) {
            return res.status(400).send({
                success: false,
                msg: "password required"
            });
        }

        if (!mobileNumber) {
            return res.status(400).send({
                success: false,
                msg: "mobile number required"
            });
        }

        if (!fname) {
            return res.status(400).send({
                success: false,
                msg: "first name required"
            });
        }
        if (!lname) {
            return res.status(400).send({
                success: false,
                msg: "last name required"
            });
        }
        if (!email) {
            return res.status(400).send({
                success: false,
                msg: "email required"
            });
        }
        if (req.body.middleName !== undefined || req.body.middleName !== null || req.body.middleName !== '')
            middleName = req.body.middleName;
        else middleName = 'NULL'

        if (password != req.body.password2) {
            return res.status(400).send({
                success: false,
                msg: "password not match"
            });
        }

        if (password.length < 6) {
            return res.status(400).send({
                success: false,
                msg: "password length should be 6 characters or more"
            });
        }

        await db.query(authQueries.getUsers, email, async function (error, results) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured",
                    error
                });
            } else if (results.length > 0) {
                return res.status(400).send({
                    success: false,
                    msg: "user already registered"
                });
            } else {
                const hash = bcrypt.hashSync(password, 8);
                delete req.body.password2;

                let secretToken = utils.random();
                var users = {
                    "firstname": fname,
                    "lastname": lname,
                    "email": email,
                    "middle_name": middleName,
                    "mobile_number": mobileNumber,
                    "password": hash,
                    "isVerified": false,
                    "token": secretToken,
                    "forgot": false,
                    "account_status" : "Incomplete"
                }
                let inserted = await db.query(authQueries.insertUserData, users);
                if (inserted) {
                    try {
                        emailUtility.transporter.sendMail(emailUtility.mailOptions(users.email, config.otp.signupSubject, config.otp.template.emailSignupHtml(secretToken)), async (error, info) => {
                            if (error) {
                                await authQueries.deleteUser(users.email)
                                console.log(error)
                                return res.status(400).send({
                                    success: true,
                                    msg: "unexpected error occured, please try to signup again"
                                });
                            } else {
                                // Show message here to email send and verify
                                console.log('Message sent: %s', info.messageId);
                                return res.status(200).send({
                                    success: true,
                                    msg: "user registered successfully, Please check email to verify"
                                });
                            }
                        });

                    } catch (e) {
                        return res.status(500).send({
                            success: false,
                            msg: e
                        });
                    }
                } else {
                    return res.status(400).send({
                        success: false,
                        msg: "user not registered due to internal error"
                    });
                }
            }
        });
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: "user not registered due to internal error"
        });
    }
}

// Store Customer address
exports.storeCustomerAddress = async (
    db, req, res) => {
    //required fields
    var user_name = req.body.user_name;
    var address_line1 = req.body.address_line1;
    var city_town_suburb = req.body.city_town_suburb;
    var state_province = req.body.state_province;
    var country = req.body.country;
    var region = req.body.region;
    var address_type = req.body.address_type;
    //optional fields
    var address_line2 = '';
    var post_code = '';

    try {
        if (!user_name) {
            return res.status(400).send({
                success: false,
                msg: "user_name required"
            });
        }

        if (!address_line1) {
            return res.status(400).send({
                success: false,
                msg: "address_line1 required"
            });
        }

        if (req.body.address_line2 !== undefined || req.body.address_line2 !== null || req.body.address_line2 !== '')
            address_line2 = req.body.address_line2;
        else address_line2 = 'NULL'

        if (!city_town_suburb) {
            return res.status(400).send({
                success: false,
                msg: "city_town_suburb required"
            });
        }
        if (!state_province) {
            return res.status(400).send({
                success: false,
                msg: "state_province required"
            });
        }
        if (req.body.post_code !== undefined || req.body.post_code !== null || req.body.post_code !== '')
            post_code = req.body.post_code;
        else post_code = 'NULL'


        if (!country) {
            return res.status(400).send({
                success: false,
                msg: "country required"
            });
        }

        if (!region) {
            return res.status(400).send({
                success: false,
                msg: "region required"
            });
        }

         if (!address_type) {
            return res.status(400).send({
                success: false,
                msg: "address_type required"
            });
        }

        await db.query(authQueries.getCustomerAddress, user_name, async function (error, results) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured",
                    error
                });
            } else if (results.length > 0) {
                     try{
                        //update customer address history here
                        db.query(authQueries.insertCustomerAddressHistory, {
                            user_name : results[0].user_name,
                            address_line1 : results[0].address_line1,
                            address_line2 : results[0].address_line2,
                            city_town_suburb : results[0].city_town_suburb,
                            state_province : results[0].state_province,
                            post_code : results[0].post_code,
                            country : results[0].country,
                            region : results[0].region,
                            address_type  : results[0].address_type,
                            create_time : new Date(),
                            update_time : null
                        } , function(err , result) {                        
                            if(err){
                                return res.status(400).send({
                                    success: false,
                                    msg: "customer address updates failed due to internal error"
                                });
                            }else{ 
                                var update_time = new Date();                           
                                var create_time = results[0].create_time;
                                //update content here
                                db.query(authQueries.updateCustomerAddress, [
                                    address_line1,
                                    address_line2,
                                    city_town_suburb,
                                    state_province,
                                    post_code,
                                    country,
                                    region,
                                    address_type,
                                    update_time,
                                    create_time,
                                    user_name] , function(err, result){
                                    if(err){
                                        return res.status(400).send({
                                            success: false,
                                            msg: "customer address updates failed due to internal error"
                                        });
                                    }else{
                                        return res.status(200).send({
                                            success: true,
                                            msg: "customer address successfully updated!"
                                        });
                                    }
                                });
                            }         
                        });
                    } catch (e) {
                        return res.status(500).send({
                            success: false,
                            msg: e
                        });
                    }


                //update customer address ends here
            } else {
                
                var cusomerAddress = {
                    "user_name" : user_name,
                    "address_line1" : address_line1,
                    "address_line2" : address_line2,
                    "city_town_suburb" : city_town_suburb,
                    "state_province" : state_province,
                    "post_code" : post_code,
                    "country" : country,
                    "region" : region,
                    "address_type"  : address_type,
                    "create_time" : new Date()
                }
                let inserted = await db.query(authQueries.insertCustomerAddress, cusomerAddress);
                if (inserted) {
                    return res.status(200).send({
                        success: true,
                        msg: "customer address added successfully"
                    });
                } else {
                    return res.status(400).send({
                        success: false,
                        msg: `unable to add customer address due to internal error :${err}`
                    });
                }
            }
        });
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to add customer address due to internal error :${err}`
        });
    }
}

// Get Customer address
exports.getCustomerAddress = async (
    db, req, res) => {

    var user_name = req.body.user_name;
    try {
        if (!user_name) {
            return res.status(400).send({
                success: false,
                msg: "user_name required"
            });
        }

        //check address existence
        await db.query(authQueries.getCustomerAddress, user_name, async function (error, results) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured ",
                    error
                });
            } else if (results.length > 0) {
                return res.status(200).send({
                    success: true,
                    msg: "Customer Address data found",
                    data : results[0]
                });

            } else {
                return res.status(400).send({
                    success: false,
                    msg: "No data found ",
                    data : []
                });
            }
        });
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: 'something bad happened' + err,
        });
    }
}

// Store Customer wallet
exports.storeCustomerWallet = async (
    db, req, res) => {
    //required fields


    var user_name = req.body.user_name;
    var account_name = req.body.account_name;
    var wallet_password = req.body.wallet_password;
    var wallet_address = req.body.wallet_address;
    var wallet_publickey = req.body.wallet_publickey;
    var wallet_type = req.body.wallet_type;
    
    try {
        if (!user_name) {
            return res.status(400).send({
                success: false,
                msg: "user_name required"
            });
        }

        if (!account_name) {
            return res.status(400).send({
                success: false,
                msg: "account_name required"
            });
        }

        if (!wallet_password) {
            return res.status(400).send({
                success: false,
                msg: "wallet_password required"
            });
        }
        if (!wallet_address) {
            return res.status(400).send({
                success: false,
                msg: "wallet_address required"
            });
        }
        if (!wallet_publickey) {
            return res.status(400).send({
                success: false,
                msg: "wallet_publickey required"
            });
        }
        
        if (!wallet_type) {
            return res.status(400).send({
                success: false,
                msg: "wallet_type required"
            });
        }

        await db.query(walletQueries.getCustomerWalletByUsername, user_name, async function (error, results) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured",
                    error
                });
            } else  {

                // const hash = bcrypt.hashSync(wallet_password, 8);
                const hash = SHA256(wallet_password);

                var customerWallet = {
                    "User_Name" : user_name,
                    "Account_Name" : account_name,
                    "Wallet_Password" : hash,
                    "Account_Id" : wallet_address,
                    "Public_Key" : wallet_publickey,
                    "Wallet_Type" : wallet_type,
                    "Create_Time" : new Date()
                }


                let inserted = await db.query(walletQueries.insertWallet, customerWallet);
                if (inserted) {
                    return res.status(200).send({
                        success: true,
                        msg: "customer wallet added successfully"
                    });
                } else {
                    return res.status(400).send({
                        success: false,
                        msg: `unable to add customer wallet due to internal error :${err}`
                    });
                }
            }
        });
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to add customer wallet due to internal error :${err}`
        });
    }
}

// Verify token of registering user
exports.verifyToken = async (
    db, req, res) => {

    const token = req.params.token;

    db.query(authQueries.getToken, token, async function (error, user) {
        if (error) {
            return res.status(400).send({
                success: false,
                message: "unexpected error occured"
            });
        } else if (user.length == 0) {
            return res.status(400).send({
                success: false,
                message: "invalid token"
            });
        } else {

            if (user[0].isVerified == 0) {
                db.query('UPDATE users SET isVerified = ? WHERE `users`.`id` = ? ', [1, user[0].id], function (err, user) {
                    if (user) {
                        return res.status(200).send({
                            success: true,
                            message: "account activated"
                        });
                    } else {
                        return res.status(400).send({
                            success: true,
                            message: "account not activated, due to bad error"
                        });
                    }
                })

            } else {
                return res.status(400).send({
                    success: true,
                    message: "user already verified"
                });
            }
        }
    })
}