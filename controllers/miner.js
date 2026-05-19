
const miner = require("../dbMethod/miner");
const wallet = require("../dbMethod/wallet");
const common = require("../dbMethod/common");
import constant from "../constants/constant";
import ErrorMessages from "../constants/errors"
import SuccessMessages from "../constants/messages"

const config = require("../config");
const emailUtility = require("../utils/emailUtility");
const jwt = require("jsonwebtoken");
var moment = require("moment");
const userQuerie = require("../services/userQueries");
const { errorResponse, routeResponseWithData, routeResponseOnlyMessage, errorResponseWithData } = require("../utils/responses");



exports.getMinerCategory = async (blockchaindb, req, res) => {
    try {
        let data = await miner.getMinerCategory(blockchaindb, req.query.walletAddress)
        if (data.length !== 0) {
            return routeResponseWithData(res, true, SuccessMessages.GENERIC.ITEM_GET_SUCCESSFULLY("Miner category"),
                data
                , 200)
        }
        else {
            console.log("ErrorMessages.MINER.MINER_WALLET_NOT_EXIST", ErrorMessages.MINER.MINER_WALLET_NOT_EXIST)
            return errorResponse(res, ErrorMessages.MINER.MINER_WALLET_NOT_EXIST, 400)
        }
    }
    catch (e) {
        console.log("error in checkMinerCategory ", err)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Get Kyc"), 500)
    }
}


// get user for miner status checking
exports.getUserToCheckMinerFeesStatus = async (db, req, res) => {

    try {
        let user = await miner.getUserToCheckMinerFeesStatus(db, req.user.username)
        return routeResponseWithData(res, true, SuccessMessages.GENERIC.ITEM_GET_SUCCESSFULLY("Miner user"),
            user
            , 200)
    }
    catch (e) {
        console.log("error in userMinerStatus ", e)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Get user"), 500)

    }

};


// resend otp token on both medium
exports.getEmailMessagesForMinerRegistration = async (db, req, res) => {
    try {
        let response = await common.getEmailMessages(db, req.query.usedBy, req.query.messageCategory)
        return res.status(200).send({
            success: true,
            message: "Get Successfully",
            data: response
        });

    }
    catch (e) {
        console.log("error in getEmailMessagesForMinerRegistration ", e)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Get email messages"), 500)

    }

}



exports.sendEmailForMinerRegistration = async (db, req, res) => {

    try {
        //get user detail wo want to send miner registration email
        const response = await common.getInformationByUniqueId(db, constant.tableName.users, "user_name", req.user.username);

        // get the admin receipent who will receive email
        const emailReceipent = await common.getPlatformEmail(db, 'Wallet_Registration')

        let receipent, subject, emailLink;
        let walletBalance = req.body.walletBalance
        for (var i = 0; i < emailReceipent.length; i++) {
            receipent = emailReceipent[i].email
            subject = emailReceipent[i].email_subject
            // if email sender volume>3000 it means he is eligbile for miner registration so with admin email send link so admin click on link and update db to allow him registration
            if (walletBalance >= 3000) {
                const jwtToken = jwt.sign(
                    {
                        email: response[0].email,
                        user_name: req.user.username,
                        walletAddress: req.body.walletAddress,
                        balance: req.body.walletBalance,
                        mobile_number: response[0].mobile_number,
                        receipentEmail: receipent
                    },
                    config.JWT_SECRET_KEY
                );

                emailLink = `<a href=${config.backend_url}/api/v1/admin/update_registration/${jwtToken}>Click the  link to reigster the wallet</a>`
            }
            else {

                emailLink = ""
            }
            console.log("emailLink", emailLink)

            try {
                await emailUtility.transporter.sendMail(
                    emailUtility.mailOptions(
                        receipent,
                        subject,
                        config.otp.template.emailForMinerRegistration(response[0].first_name,
                            response[0].last_name,
                            response[0].mobile_number,
                            response[0].email,
                            req.user.username,
                            req.body.walletName,
                            req.body.walletAddress,
                            req.body.walletBalance,
                            req.body.emailPurpose,
                            emailLink)
                    )
                );

                return routeResponseOnlyMessage(res, true, SuccessMessages.MINER.RECEIVER_EMAIL_FOR_WALLET_REGISTRATION_SUCCESS)

            } catch (e) {
                console.log("error in sendEmailForMinerRegistration", e)

                return errorResponse(res, ErrorMessages.AUTH.NETOWRK_PROBLEM_ERROR, 400)
            }
        }
    }
    catch (e) {
        console.log("error in sendEmailForMinerRegistration ", e)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Fail to get user detail"), 500)
    }
}



exports.updateMinerRegistrationStatus = async (db, req, res) => {

    const _data = jwt.decode(req.params.token)

    try {
        //let datetime = moment().format('YYYY-MM-DD  HH:mm:ss.000');
        let datetime = new Date().toISOString().slice(0, 19).replace('T', ' ')
        const response = await common.getInformationByUniqueId(db, constant.tableName.users, "user_name", _data.user_name);

        // check this user has already activated as miner
        if (response[0].miner_fees_received === 1) {
            return routeResponseOnlyMessage(res, true, SuccessMessages.MINER.ALREADY_ACTIVE_FOR_MINER_REGISTRATION)
        }
        const updateRes = await miner.updateMinerFeesReceivedStatus(db, _data.user_name, datetime)
        if (updateRes.affectedRows === 1) {
            let email = _data.email
            let receipent = _data.receipentEmail

            try {
                await emailUtility.transporter.sendMail(
                    emailUtility.mailOptions(email, config.otp.userRegistration, config.otp.template.emailForMinerRegistrationSuccessToUser(response[0].first_name,
                        response[0].last_name,
                        response[0].mobile_number,
                        response[0].user_name,
                        _data.walletAddress,
                        _data.balance

                    )),
                );

                try {
                    emailUtility.transporter.sendMail(
                        emailUtility.mailOptions(
                            receipent, config.otp.walletRegistration,
                            config.otp.template.emailForMinerRegistrationSuccessToAdmin(response[0].first_name,
                                response[0].last_name,
                                response[0].mobile_number,
                                response[0].user_name,
                                _data.walletAddress,
                                _data.balance,
                                response[0].email
                            )
                        )
                    );

                }
                catch (e) {
                    console.log("error in send admin email on wallet registration", e)

                }

                return routeResponseOnlyMessage(res, true, SuccessMessages.MINER.ACTIVATE_AS_MINER_REGISTERED_SUCCESSS)

            } catch (e) {
                console.log("error in send user email on wallet registration", e)

                return errorResponse(res, ErrorMessages.AUTH.NETOWRK_PROBLEM_ERROR, 400)
            }
        }
        else {
            return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Update miner fees received"), 500)
        }
    }
    catch (e) {
        console.log("error is updateMinerRegistrationStatus", e)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Update miner fees received"), 500)
    }
}


// Update mint session

exports.updateMintSession = async (
    blockchaindb, req, res) => {

    var address = req.body.address;
    var mint_time = new Date().toISOString().slice(0, 19).replace('T', ' ');


    // check wether you wallet is mintable or not

    try {
        let updated = await miner.updateMintSession(blockchaindb, mint_time, address)
        console.log("updated", updated)
        if (updated.affectedRows === 1) {
            return routeResponseOnlyMessage(res, true, "Mint session updated")

        }
        else {
            return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Mint time update"), 500)
        }

    }
    catch (e) {
        console.log("error is updateMintSession", e)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Mint time update"), 500)
    }
}


// book miner slot

exports.bookMinerSlotV1 = async (customer_db, blockchain_db, req, res) => {

    const username = req.body.username;
    const walletAddress = req.body.walletAddress;
    const category = req.body.category;
    let usiLimit = req.body.usiLimit;
    const localtime = req.body.localtime;
    let createTime = new Date().toISOString().slice(0, 19).replace('T', ' ')


    try {

        await customer_db.query(
            userQuerie.getUserByUsername,
            username,
            async function (error, results) {
                if (error) {
                    return res.status(400).send({
                        success: false,
                        msg: "error",
                        error,
                    });

                } else if (results.length > 0) {
                    try {
                        let booking_id = null;
                        //call to stored procedure for miner booking slot
                        blockchain_db.query(
                            userQuerie.callToBookingStoredProcedureV1,
                            [username, category, localtime],
                            async function (err, result) {
                                if (err) {
                                    console.log("book miner slot v1 error", err);
                                    return res.status(400).send({
                                        success: false,
                                        msg: "Error during booking. Try again",
                                        err: err,
                                    });

                                }

                                // If error is null it means some success is achieved
                                console.log("book miner slot v1 result response", result, result[0], result[0].affectedRows);
                                if (
                                    !(
                                        result &&
                                        Array.isArray(result) &&
                                        result.length > 1 &&
                                        Array.isArray(result[1]) &&
                                        result[1].length > 0 &&
                                        result[1][0].booking_id >= 0
                                    )
                                ) {
                                    return res.status(500).send({
                                        success: false,
                                        msg: "Unable to book slot. Try again",
                                        result: result,
                                    });

                                }
                                if (result[0].affectedRows > 0) {
                                    try {
                                        // add mintable wallet
                                        await wallet.addMintableWallet(blockchain_db, walletAddress, category)
                                        // add miner registration
                                        await miner.minerRegistration(blockchain_db, username, walletAddress, category, usiLimit, localtime, createTime)
                                    }
                                    catch (e) {
                                        console.log("error", e)

                                    }

                                }

                                return res.status(200).send({
                                    success: true,
                                    msg: "Successfully Booked Slot",
                                    isBookingDone: true,
                                    booking_id: result[1][0].booking_id,
                                });
                            }
                        );
                    } catch (e) {
                        return res.status(500).send({
                            success: false,
                            msg: e,
                        });
                    }
                } else {
                    return res.status(400).send({
                        success: false,
                        msg: "user with username:" + username + " not found",
                        error,
                    });
                }
            }
        );
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to update user data due to internal error :${err}`,
        });

    }
};

exports.rollbackMinerSlot = async (customer_db, blockchain_db, req, res) => {
    console.log("i am call", req.body)
    const bookingId = req.body.bookingId;

    if (!bookingId) {
        return res.status(400).send({
            success: false,
            msg: "Booking row id required",
        });
    }

    try {
        await blockchain_db.query(
            userQuerie.rollbackMinerBookingStoredProcedure,
            [bookingId],
            async function (err, result) {
                if (err) {
                    console.log("rollbackMinerBookingStoredProcedure error", err);
                    return res.status(400).send({
                        success: false,
                        err: err,
                    });
                } else {
                    // delete mintable wallet
                    try {
                        await wallet.upldateMintableOnWalletRegisterRollback(blockchain_db, req.body.walletAddress)
                        // add miner registration
                        await miner.deleteMintableWallet(blockchain_db, req.body.username, req.body.walletAddress)

                    }
                    catch (e) {

                    }

                    return res.status(200).send({
                        success: true,
                        msg: "Successfully Rolled back booking slot",
                    });
                }
            }
        );
    } catch (e) {
        console.log("[rollbackMinerSlot]", e);
    }
};

