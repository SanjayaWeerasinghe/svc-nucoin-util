const bcrypt = require("bcryptjs");
const config = require("../config");
const emailUtility = require("../utils/emailUtility");
const utils = require("../utils/randomTokenUtility");
const { errorResponse, routeResponseWithData, routeResponseOnlyMessage, errorResponseWithData } = require("../utils/responses");
const authQueries = require("../services/authQueries");
const walletQueries = require("../services/walletQueries");

const CryptoJS = require("crypto-js");
const emailValidator = require("email-validator");
const { user } = require("./login");
const jwt = require("jsonwebtoken");
import axios from "axios";
import randomInt from "random-int";
import constant from "../constants/constant";
var moment = require("moment");
import ErrorMessages from "../constants/errors"
import SuccessMessages from "../constants/messages"
const auth = require("../dbMethod/auth");
let referralCodeGenerator = require('referral-code-generator')
var fs = require("fs");
var path = require("path");
var crypto = require("crypto");
var s3 = require("s3");
var client1 = s3.createClient({
    maxAsyncS3: 20, // this is the default
    s3RetryCount: 3, // this is the default
    s3RetryDelay: 1000, // this is the default
    multipartUploadThreshold: 20971520, // this is the default (20 MB)
    multipartUploadSize: 15728640, // this is the default (15 MB)
    s3Options: {
        accessKeyId: config.s3.accessKeyId,
        secretAccessKey: config.s3.secretAccessKey,
        endpoint: process.env.S3_ENDPOINT,
        s3ForcePathStyle: true,
    },
});

const sendMessage = require("../services/messageService");
const client = require("twilio")(
    config.message.twillioAccountSid,
    config.message.twillioAuthToken
);

//  =========================================== REGISTER USER =======================================
exports.register = async (db, kyc_db, req, res) => {
    let validatePhoneNumber,
        countryCode,
        userCountry,
        toggleValue,
        otpNumber,
        user_referal,
        IsUserVerified;
    var utcMoment, utcDate;


    try {
        const user_name = req.body.userName;
        const email = req.body.email;
        const first_name = req.body.fname;
        const last_name = req.body.lname;
        let mobile_number = req.body.mobileNumber;
        const password = req.body.password;
        const gender = req.body.gender;
        const middle_name = req.body.middleName || "";
        const age = req.body.dateOfBirth
        const referral = req.body.referral


        if (password !== req.body.confirmPassword) {
            // return error
            return errorResponse(res, ErrorMessages.AUTH.PASSWORD_NOT_MATCH, 400)
        }

        // ================== Check username already exist ===================
        try {
            let username = await auth.getInformationByUniqueId(db, constant.tableName.users, "user_name", user_name);
            if (username.length !== 0) {
                return errorResponse(res, ErrorMessages.AUTH.USERNAME_ALREADY_EXIST(user_name), 400)
            }
        } catch (e) {
            console.log("Username already exist query error in register", e)
            return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Username already exist checking"), 500)
        }
        // =============================== End ===========================

        // ================== Check Phone number valid ===================

        try {
            validatePhoneNumber = await client.lookups.v1
                .phoneNumbers(mobile_number)
                .fetch({ countryCode: "US" });
        } catch (e) {
            console.log("Error in validate phone in register", e)
            return errorResponse(res, ErrorMessages.AUTH.WRONG_PNONE_NUMBER, 400)
        }

        mobile_number = validatePhoneNumber.phoneNumber;
        countryCode = validatePhoneNumber.countryCode;

        // =============================== End ===========================

        // ================== Check phone number already exist ===================
        try {
            let mobileNumber = await auth.getInformationByUniqueId(db, constant.tableName.users, "mobile_number", mobile_number);

            if (mobileNumber.length !== 0) {
                return errorResponse(res, ErrorMessages.AUTH.PHONE_ALREADY_EXIST(mobile_number), 400)
            }
        } catch (e) {
            console.log("phoneNumber already exist query error in register", e)
            return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Phone number already exist checking"), 500)
        }
        // =============================== End ===========================

        // ================== Check email already exist ===================
        try {
            let user_email = await auth.getInformationByUniqueId(db, constant.tableName.users, "email", email);

            if (user_email.length !== 0) {
                return errorResponse(res, ErrorMessages.AUTH.EMAIL_ALREADY_EXIST(email), 400)
            }
        } catch (e) {
            console.log("email already exist query error in register", e)
            return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("email already exist checking"), 500)
        }
        // =============================== End ===========================


        // ================== Check referral code  exist ===================
        if (referral) {
            try {
                user_referal = await auth.getInformationByUniqueId(db, constant.tableName.reference_user, "reference_code", referral);
                if (user_referal.length === 0) {
                    return errorResponse(res, ErrorMessages.AUTH.REFERRAL_CODE_NOT_EXIST, 400)
                }
            } catch (e) {
                console.log("referral code exist query error in register", e)
                return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Referral code exist checking"), 500)
            }
        }
        // =============================== End ===========================

        // ================== get country from country code ===================
        try {
            let country = await auth.getInformationByUniqueId(db, constant.tableName.country, "country_iso_code", countryCode);

            if (country.length !== 0) {
                userCountry = country[0].country_name;
            } else {
                userCountry = "Unknown";
            }
        } catch (e) {
            console.log("country get againt iso code query error in register", e)
            return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Country exist against iso code checking"), 500)
        }
        // =============================== End ===========================

        // first we check platform toggle

        try {

            toggleValue = await axios.get(`${config.backend_url}/api/check_toggle_status?toggle_column=toggle_signup_otp&&country=${userCountry}`)
            toggleValue = toggleValue.data.toggle_signup_otp.calculated_toggle;

        } catch (e) {
            toggleValue = 0
        }
        const hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
        utcMoment = moment.utc();
        utcDate = new Date(utcMoment.format());

        otpNumber = randomInt(100000, 999999);


        if (toggleValue == 1) {
            IsUserVerified = 0;
        } else {
            IsUserVerified = 1;
            otpNumber = 0;
        }

        //Now we will save the user

        const users = {
            user_name: user_name,
            first_name: first_name,
            last_name: last_name,
            email: email,
            gender: gender,
            middle_name: middle_name,
            mobile_number: mobile_number,
            password: hash,
            isVerified: IsUserVerified,
            token: otpNumber,
            create_time: utcDate,
            otp_create_time: utcDate,
            country_name: userCountry,
            date_of_birth: age
        };
        // ================== insert the data in db ===================
        try {
            let inserted = await auth.inserUser(db, users)

            // if data inserted successfully
            if (inserted.affectedRows === 1) {

                let username = await auth.getInformationByUniqueId(db, constant.tableName.users, "user_name", user_name);
                // if user come through some referral then save reference user 
                if (referral) {
                    try {
                        await auth.storeReferralTransaction(db, username[0].user_name, user_referal[0].id)
                    }
                    catch (e) {

                        // If we face some problem to store referell then also revert the insert operation
                        auth.deleteInformationByUniqueId(db, constant.tableName.users, "email", email);
                        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Referral code acceptance"), 500)
                    }
                }
                // if toggle==1 send otp code to email and phone
                if (toggleValue == 1) {

                    let emailSendFail = false, phoneSendFail = false
                    //  ===================== Send phone otp =============
                    try {
                        await sendMessage(
                            mobile_number,
                            `Your otp verification number for nucoin is : ${otpNumber}.Please put this number to given box to complete the process.Thanks!`
                        );
                    }
                    catch (e) {
                        console.log("Send phone otp fail in register", e)
                        phoneSendFail = true

                    }
                    // ===================== End Send phone otp =============
                    //  ===================== Send email otp =============
                    try {

                        await emailUtility.transporter.sendMail(
                            emailUtility.mailOptions(
                                email,
                                config.otp.signupSubject,
                                config.otp.template.emailSignupOtp(otpNumber)
                            )
                        );
                    }
                    catch (e) {
                        console.log("Send email otp fail in register", e)
                        emailSendFail = true
                    }
                    //  ===================== End Send email otp=============
                    // if both email and phone send fail then throw error if one of them success then register
                    if (emailSendFail === true && phoneSendFail === true) {
                        //we need to revert the insert query and referral store query
                        if (referral) {
                            auth.deleteInformationByUniqueId(db, constant.tableName.referral_transaction, "referral_user", username[0].user_name);
                        }
                        auth.deleteInformationByUniqueId(db, constant.tableName.users, "email", email);
                        return errorResponse(res, ErrorMessages.AUTH.USER_REGISTER_FAIL, 400)

                    }
                    else {

                        return routeResponseWithData(res, true, SuccessMessages.AUTH.REGISTER_SUCCESSFULLY(email, mobile_number), {
                            toggle: 1,
                            phone: mobile_number,
                        }, 200)

                    }

                }// end if toggle exist
                // if toggle===0 then we will not send the opt code
                else {
                    return routeResponseWithData(res, true, SuccessMessages.AUTH.REGISTER_SUCCESSFULLY_WITHOUT_OTP, {
                        toggle: 0

                    }, 200)

                }
                // =================== toggle check end ===============
            }// end insset if statement of success
            else {
                console.log("insert user error in register", e)
                return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Insert user in db"), 500)
            }
        }// end try block of insert user
        catch (e) {
            console.log("insert user error in register", e)
            return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Insert user in db"), 500)

        }

    }// end main try block

    catch (err) {
        console.log("User registration fail in register", err);
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("User registration"), 500)
    }
};
//  =========================================== Register user End ===============================

//  =========================================== LOGIN USER =======================================
exports.login = async (db, kycdb, req, res) => {
    var user_name = req.body.userName;
    var password = req.body.password;
    var admin = false;
    let toggleValue;


    // first check username exist or not
    try {
        // decrypt password
        var hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
        // get user by username and password
        let account = await auth.getUserByUsernameAndPassword(db, user_name, hash);

        // username exist
        if (account.length !== 0) {
            // check his account is active or not
            if (account[0].isVerified == false) {

                return errorResponseWithData(res, ErrorMessages.AUTH.UNVERIFIED_ACCOUNT, 400, { phone: account[0].mobile_number, email: account[0].email })
                //return routeResponseWithData(res, true, ErrorMessages.AUTH.UNVERIFIED_ACCOUNT, { phone: account[0].mobile_number, email: account[0].email }, 200)
            }

            // check toggle 
            try {
                toggleValue = await axios.get(`${config.backend_url}/api/check_toggle_status?toggle_column=toggle_login_otp&&country=${account[0].country_name}&&username=${account[0].user_name}`)
                toggleValue = toggleValue.data.toggle_login_otp.calculated_toggle;

            } catch (e) {
                toggleValue = 0
            }
            // if toggle is 1 then send otp
            if (toggleValue === 1) {
                var utcMoment = moment.utc();
                var utcDate = new Date(utcMoment.format());
                const otpNumber = randomInt(100000, 999999);
                let emailSendFail = false, phoneSendFail = false;

                let updateToken = await auth.updateUserOnLoginToggleOtpOn(db, otpNumber, utcDate, account[0].id)
                if (updateToken.affectedRows === 1) {
                    // send email
                    try {
                        await sendMessage(
                            account[0].mobile_number,
                            `Your otp verification number for nucoin is : ${otpNumber}  please verify this to complete the process`
                        );
                    } catch (e) {
                        phoneSendFail = true

                    }
                    try {
                        await emailUtility.transporter.sendMail(
                            emailUtility.mailOptions(
                                account[0].email,
                                config.otp.loginSubject,
                                config.otp.template.emailLoginOtp(otpNumber)
                            )
                        );
                    } catch (e) {
                        emailSendFail = true

                    }

                    // if both email and phone send fail then throw error if one of then pass login
                    if (emailSendFail === true && phoneSendFail === true) {
                        //we need to revert the insert query and referral store query
                        return errorResponse(res, ErrorMessages.AUTH.USER_REGISTER_FAIL, 400)

                    }
                    else {

                        return routeResponseWithData(res, true, SuccessMessages.AUTH.LOGIN_SUCCESSFULLY_OTP(account[0].email, account[0].mobile_number), {
                            phone: account[0].mobile_number,
                            email: account[0].email,
                            toggle_login_otp: toggleValue
                        }, 200)

                    }


                }
                else {

                    return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Udpate data on login toggle otp"), 500)
                }

            }
            else {

                // get kyc state value
                try {
                    let kycStatus = await auth.getInformationByUniqueId(kycdb, constant.tableName.ai_kyc_document_validation_progress, "user_name", account[0].user_name);

                    if (kycStatus.length !== 0) {
                        kycStatus = kycStatus[0].kyc_status
                    }
                    else {
                        kycStatus = 0
                    }

                    // generate jwt token and send response back
                    const jwtToken = jwt.sign(
                        {
                            username: req.body.userName,
                            user_name: req.body.userName,
                            email: req.body.userName,
                            id: account[0].id,
                            mobile_number: account[0].mobile_number,
                        },
                        config.JWT_SECRET_KEY,
                        {
                            expiresIn: config.SESSION_EXPIRES_IN,
                        }
                    );
                    return routeResponseWithData(res, true, SuccessMessages.AUTH.LOGIN_MESSAGE,
                        {
                            token: jwtToken,
                            user: {
                                username: account[0].user_name,
                                user_email: account[0].email,
                                firstname: account[0].firstname,
                                middle_name: account[0].middle_name,
                                lastname: account[0].lastname,
                                mobile_number: account[0].mobile_number,
                                account_status: account[0].account_status,
                                country: account[0].country_name,
                                kyc_status: kycStatus,
                                toggle_login_otp: toggleValue,

                            }
                        }
                        , 200)
                }
                catch (e) {
                    console.log("Error in getting kyc status in login", e)
                    return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Get kyc status"), 500)

                }
            }
        }
        // if user not exist
        else {
            return errorResponse(res, ErrorMessages.AUTH.USER_NOT_FOUND, 400)
        }
    } catch (e) {
        console.log("Username exist query error in login", e)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Username exist checking", e), 500)
    }
};

//  =========================================== Login user End ======================


//  =========================================== VERIFY OTP =======================================
exports.verifyOtpToken = async (db, req, res) => {

    try {
        // check user with mobile number and otp code exist
        let getUserAgainstOtpCode = await auth.getUserAgainstPhoneAndOtpCode(db, req.body.otpCode, req.body.authValue)

        // if not exist
        if (getUserAgainstOtpCode.length === 0) {
            return errorResponse(res, ErrorMessages.AUTH.INVALID_OTP, 400)
        }
        // if exist update the db and send back response
        else {
            let verifyAccountResult = await auth.verifiedAccount(db, getUserAgainstOtpCode[0].id)

            if (verifyAccountResult.affectedRows === 1) {
                routeResponseOnlyMessage(res, true, SuccessMessages.AUTH.VERIFY_MESSAGE)
            }
            else {
                return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Verify otp"), 500)

            }
        }

    }
    catch (e) {
        console.log("Error in getUserAgainstOtpCode in verifyOtpToken", e)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Verify otp"), 500)

    }
}
//  =========================================== VERIFY OTP END ========================

//  =========================================== RESEND OTP START ======================

exports.resendOtpToken = async (db, req, res) => {

    const mobileNumber = req.body.mobileNumber;
    const email = req.body.email;
    try {
        // user exist with this email and phone
        let getUserByPhoneAndEmail = await auth.getUserByPhoneAndEmail(db, email, mobileNumber)
        if (getUserByPhoneAndEmail.length === 0) {
            return errorResponse(res, ErrorMessages.COMMON_VALIDATION_ERROR.USER_NOT_FOUND, 400)
        }
        else {
            // genrate new otp and update db
            var utcMoment = moment.utc();
            var utcDate = new Date(utcMoment.format());
            const otpNumber = randomInt(100000, 999999);
            let emailSendFail = false, phoneSendFail = false;
            let updateToken = await auth.updateUserOnLoginToggleOtpOn(db, otpNumber, utcDate, getUserByPhoneAndEmail[0].id)
            if (updateToken.affectedRows === 1) {
                // send otp on phone
                try {
                    await sendMessage(
                        mobileNumber,
                        `Your otp verification number for nucoin is : ${otpNumber}  please verify this to complete the process`
                    );
                } catch (e) {

                    phoneSendFail = true
                }
                //send otp on email
                try {
                    await emailUtility.transporter.sendMail(
                        emailUtility.mailOptions(
                            email,
                            config.otp.resendOtpSubject,
                            config.otp.template.resendOtp(otpNumber)
                        )
                    );
                } catch (e) {
                    emailSendFail = true
                }
                // if both email and phone send fail then throw error if one of then pass login
                if (emailSendFail === true && phoneSendFail === true) {
                    //we need to revert the insert query and referral store query
                    return errorResponse(res, ErrorMessages.AUTH.NETOWRK_PROBLEM_ERROR, 400)
                }
                else {
                    return routeResponseOnlyMessage(res, true, SuccessMessages.AUTH.RESEND_OTP)
                }
            }
            else {
                console.log("Error in resendOtpToken in resendOtpToken", e)
                return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Resend otp"), 500)
            }
        }
    }
    catch (e) {
        console.log("Error in resendOtpToken in resendOtpToken", e)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Resend otp"), 500)
    }
};
//  =========================================== RESEND OTP END ========================


exports.forgotCredentials = async (db, req, res) => {

    if (req.body.authenticateMediumType === "Email") {
        let user_email
        // email is required
        if (req.body.email === null || req.body.email === undefined) {
            return errorResponse(res, ErrorMessages.COMMON_VALIDATION_ERROR.REQUIRED_FIELD_ERROR("email"), 400)
        }
        // first check if user exist against the provided email
        try {
            user_email = await auth.getInformationByUniqueId(db, constant.tableName.users, "email", req.body.email);
            // if user not exist
            if (user_email.length === 0) {
                return errorResponse(res, ErrorMessages.AUTH.ACCOUNT_NOT_FOUND(req.body.email, req.body.authenticateMediumType), 400)
            }
            // user exist
            if (req.body.forgotType === "Password") {
                // we will send otp code and update db

                var utcMoment = moment.utc();
                var utcDate = new Date(utcMoment.format());
                const otpNumber = randomInt(100000, 999999);


                let updateToken = await auth.updateUserOnLoginToggleOtpOn(db, otpNumber, utcDate, user_email[0].id)
                if (updateToken.affectedRows === 1) {
                    try {
                        await emailUtility.transporter.sendMail(
                            emailUtility.mailOptions(
                                user_email[0].email,
                                config.otp.forgotSubject,
                                config.otp.template.emailForgotPassword(otpNumber)
                            )
                        );
                        return routeResponseOnlyMessage(res, true, SuccessMessages.AUTH.FOGET_PASSWORD_OTP_SEND_SUCCESSFULLY("email"))
                    } catch (e) {
                        console.log("error", e)

                        return errorResponse(res, ErrorMessages.AUTH.NETOWRK_PROBLEM_ERROR, 400)
                    }
                }
                else {
                    return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Send otp on forget password"), 500)
                }

            }
            else if (req.body.forgotType === "Username") {
                // send username to user email
                try {
                    await emailUtility.transporter.sendMail(
                        emailUtility.mailOptions(
                            user_email[0].email,
                            config.otp.forgetUsernameSubject,
                            config.otp.template.emailForgotUsername(user_email[0].user_name)
                        )
                    );
                    return routeResponseOnlyMessage(res, true, SuccessMessages.AUTH.USER_NAME_SEND_SUCCESSFULLY("username", "email"))

                } catch (e) {

                    return errorResponse(res, ErrorMessages.AUTH.NETOWRK_PROBLEM_ERROR, 400)
                }
            }

        } catch (e) {
            console.log("email exist query error in forgotCredentials ", e)
            return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("email exist checking"), 500)
        }
    }

    // if medium is phone
    else if (req.body.authenticateMediumType === "Phone") {
        let user
        var utcMoment = moment.utc();
        var utcDate = new Date(utcMoment.format());
        const otpNumber = randomInt(100000, 999999);


        // phone is required
        if (req.body.phone === null || req.body.phone === undefined) {
            return errorResponse(res, ErrorMessages.COMMON_VALIDATION_ERROR.REQUIRED_FIELD_ERROR("phone"), 400)
        }

        // check if phone number exist
        try {
            let validatePhoneNumber

            // =======check phone validation=======
            try {
                validatePhoneNumber = await client.lookups.v1
                    .phoneNumbers(req.body.phone)
                    .fetch({ countryCode: "US" });
            } catch (e) {
                // if phone number invalid and user exist  it mean this user signup before phone number implementation on our platform
                user = await auth.getInformationByUniqueId(db, constant.tableName.users, "mobile_number", req.body.phone);
                if (user.length !== 0) {
                    return errorResponse(res, ErrorMessages.AUTH.PHONE_INVALID_PREVIOUS, 400)
                }
                else {
                    console.log("Error in validate phone in forget credential", e)
                    return errorResponse(res, ErrorMessages.AUTH.WRONG_PNONE_NUMBER, 400)
                }
            }
            // ============= End Phone Validation =========

            validatePhoneNumber = validatePhoneNumber.phoneNumber

            // check user exist
            user = await auth.getInformationByUniqueId(db, constant.tableName.users, "mobile_number", validatePhoneNumber);
            //if not exist
            if (user.length === 0) {
                return errorResponse(res, ErrorMessages.AUTH.ACCOUNT_NOT_FOUND(validatePhoneNumber, req.body.authenticateMediumType), 400)
            }

            if (req.body.forgotType === "Password") {

                // if exist


                let updateToken = await auth.updateUserOnLoginToggleOtpOn(db, otpNumber, utcDate, user[0].id)
                // if user update 
                if (updateToken.affectedRows === 1) {
                    // send message
                    try {
                        await sendMessage(
                            user[0].mobile_number,
                            `For the completion of reset password process your otp token is: ${otpNumber}.`
                        );
                        return routeResponseOnlyMessage(res, true, SuccessMessages.AUTH.FOGET_PASSWORD_OTP_SEND_SUCCESSFULLY("phone"))
                    } catch (e) {
                        console.log("phoneNumber  exist query error in forgotCredentials ", e)
                        return errorResponse(res, ErrorMessages.AUTH.NETOWRK_PROBLEM_ERROR, 400)
                    }
                }
                // if user not update
                else {
                    return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("update otp against phone number"), 500)
                }


            }
            // if forgot type is username
            else if (req.body.forgotType === "Username") {
                const username = user[0].user_name

                try {

                    await sendMessage(
                        user[0].mobile_number,
                        `For the forget username process your otp is: ${username}.`
                        // `For the completion of forget username process your usenrmae is: ${username}.`
                    );
                    return routeResponseOnlyMessage(res, true, SuccessMessages.AUTH.USER_NAME_SEND_SUCCESSFULLY("username", "phone"))
                } catch (e) {
                    console.log("phoneNumber already exist query error in forgotCredentials ", e)
                    return errorResponse(res, ErrorMessages.AUTH.NETOWRK_PROBLEM_ERROR, 400)
                }

            }

        } catch (e) {
            console.log("phoneNumber already exist query error in forgotCredentials", e)
            return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Phone number already exist checking"), 500)
        }
    }

}

//============================= END FORGET ===========


exports.updateUserPassword = async (db, req, res) => {
    try {

        var password = req.body.password;
        var confirmPassword = req.body.confirmPassword;
        let otpCode = req.body.otpCode;
        if (password !== req.body.confirmPassword) {
            // return error
            return errorResponse(res, ErrorMessages.AUTH.PASSWORD_NOT_MATCH, 400)
        }
        // get user by otp code
        let user = await auth.getInformationByUniqueId(db, constant.tableName.users, "token", otpCode);
        //if not exist
        if (user.length === 0) {
            return errorResponse(res, ErrorMessages.AUTH.WRONG_OTP_CODE, 400)
        }
        const hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
        await auth.updatePasswordByID(db, hash, user[0].id);

        //return response
        return routeResponseOnlyMessage(res, true, SuccessMessages.GENERIC.ITEM_UPDATED_SUCCESSFULLY("Password"))


    } catch (e) {
        console.log("error in updateUserPassword", e);
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Phone number already exist checking"), 500)
    }
};


// authenticate user through nft


exports.loginNft = async (db, kycdb, req, res) => {


    try {


        const decodedUser = jwt.decode(req.headers.authorization)
        let user_name = decodedUser.email
        

        let account = await auth.getInformationByUniqueId(db, constant.tableName.users, "user_name", user_name);
        let kycStatus = await auth.getInformationByUniqueId(kycdb, constant.tableName.ai_kyc_document_validation_progress, "user_name", user_name);

        if (kycStatus.length !== 0) {
            kycStatus = kycStatus[0].kyc_status
        }
        else {
            kycStatus = 0
        }
       


        const jwtToken = jwt.sign(
            {
                username: user_name,
                user_name: user_name,
                email: user_name,
                id: account[0].id,
                mobile_number: account[0].mobile_number,
            },
            config.JWT_SECRET_KEY,
            {
                expiresIn: config.SESSION_EXPIRES_IN,
            }
        );

        return routeResponseWithData(res, true, SuccessMessages.AUTH.LOGIN_MESSAGE,
            {
                token: jwtToken,
                user: {
                    username: account[0].user_name,
                    user_email: account[0].email,
                    firstname: account[0].firstname,
                    middle_name: account[0].middle_name,
                    lastname: account[0].lastname,
                    mobile_number: account[0].mobile_number,
                    account_status: account[0].account_status,
                    country: account[0].country_name,
                    kyc_status: kycStatus,


                }
            }
            , 200)

    } catch (e) {
        console.log("error in updateUserPassword", e);
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("kyc login"), 500)
    }

}

