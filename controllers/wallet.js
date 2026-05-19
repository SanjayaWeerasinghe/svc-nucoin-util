
const auth = require("../dbMethod/auth");
const wallet = require("../dbMethod/wallet");
import constant from "../constants/constant";
import ErrorMessages from "../constants/errors"
import SuccessMessages from "../constants/messages"
const config = require('../config');
const axios = require('axios');
const CryptoJS = require("crypto-js");
const walletQueries = require('../services/walletQueries');
const userQueries = require('../services/userQueries');
const { errorResponse, routeResponseWithData, routeResponseOnlyMessage } = require("../utils/responses");

const { signatureVerify } = require("@polkadot/util-crypto");
const { stringToU8a, u8aToHex, isHex } = require("@polkadot/util");
const { decodeAddress, encodeAddress } = require('@polkadot/keyring');
import { Keyring } from '@polkadot/api';




//  check user wallet count
exports.checkUserWallte = async (
    blockchaindb, req, res) => {

    //var user_name = req.body.userName;
    const user_name = req.user.username;

    try {
        let userWallet = await auth.getInformationByUniqueId(blockchaindb, constant.tableName.customer_wallet, "user_name", user_name);
        return routeResponseWithData(res, true, SuccessMessages.GENERIC.ITEM_GET_SUCCESSFULLY("wallet count"),
            { total_wallet: userWallet.length }
            , 200)
    } catch (err) {
        console.log("error in checkUserWallte ", err)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Check User Wallet"), 500)
    }
}

// get the detail of user wallet
exports.getUserWalletDetails = async (
    blockchaindb, req, res) => {
    let registerAsMiner = false
    let airdropWallet = false
    var user_name = req.user.username;

    try {
        let userWallet = await wallet.getCustomerWalletByUsername(blockchaindb, constant.tableName.customer_wallet, "user_name", user_name);
        console.log("userWallet", userWallet)
        // get the balance of each wallet
        for (var i = 0; i < userWallet.length; i++) {
            // check any account is register as a miner
            if (userWallet[i].mintable_wallet !== 0) {
                registerAsMiner = true
            }
            if (userWallet[i].airdrop_nominated_wallet === 1) {
                airdropWallet = true
            }
            // get the balance of each account and update wallet detail object
            try {
                let balanceResponse = await axios.get(
                    `${config.urls.userServicesApiUrl}/v1/bc/wallet/balance/${userWallet[i].account_id}`,
                    {
                        headers: {
                            authorization: req.headers['authorization'],
                        }
                    }
                );
                userWallet[i].balance = balanceResponse.data.balance
            }
            catch (err) {
                console.log("error in get balance ", err)
                return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Balance"), 400)
            }
        }
        return routeResponseWithData(res, true, SuccessMessages.GENERIC.ITEM_GET_SUCCESSFULLY("User walet detail"),
            { results: userWallet, registerAsMiner: registerAsMiner, airdrop: airdropWallet }
            , 200)

    } catch (err) {
        console.log("error in checkUserWallte ", err)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Get user wallet detail"), 500)
    }
}


// store customer wallet
exports.storeCustomerWallet = async (blockchaindb, req, res) => {
    const hash = CryptoJS.SHA256(req.body.walletPassword).toString(
        CryptoJS.enc.Hex
    );
    console.log("hash", hash, req.body, new Date())

    try {
        var customerWallet = {
            user_name: req.user.username,
            account_name: req.body.accountName,
            wallet_password: hash,
            wallet_address: req.body.walletAddress,
            public_key: req.body.walletPublickey,
            wallet_type: req.body.walletType,
            mintable_wallet: "0",
            wallet_status: "Valid",
            create_time: new Date().toISOString().slice(0, 19).replace('T', ' '),
        };


        try {
            let inserted = await wallet.storeCustomerWallet(blockchaindb, customerWallet)

            // if data inserted successfully
            if (inserted.affectedRows === 1) {
                return routeResponseWithData(res, true, SuccessMessages.GENERIC.ITEM_CREATED_SUCCESSFULLY("User wallet"),
                    {
                        user_name: req.body.userName,
                        account_name: req.body.accountName,
                        wallet_address: req.body.walletAddress,
                    }
                    , 200)
            }
            else {
                return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Store customer wallet"), 500)
            }
        }
        catch (e) {
            console.log("error in storeCustomerWallet ", e)
            return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Store customer wallet", e), 500)
        }

    } catch (err) {
        console.log("error in storeCustomerWallet ", err)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Get user wallet detail", err), 500)
    }
};

// update wallet password

exports.updateCustomerWalletPassword = async (
    blockchaindb, req, res) => {

    var username = req.user.username;
    var walletAddress = req.body.walletAddress;
    var walletPassword = req.body.walletPassword;
    var confirmWalletPassword = req.body.confirmWalletPassword;
    try {

        if (walletPassword !== confirmWalletPassword) {
            // return error
            return errorResponse(res, ErrorMessages.AUTH.PASSWORD_NOT_MATCH, 400)
        }
        // ==================== check user has any wallet exist against the given wallet address ===============
        let walletExist = await wallet.getCustomerWalletByUsernameAndAccountID(blockchaindb, username, walletAddress);

        if (walletExist.length === 0) {
            return errorResponse(res, ErrorMessages.WALLET.WALLET_NOT_EXIST(walletAddress), 400)

        }
        // update password
        var hash = CryptoJS.SHA256(walletPassword).toString(CryptoJS.enc.Hex);

        // update password
        await wallet.updateWalletPassword(blockchaindb, hash, username)

        return routeResponseOnlyMessage(res, true, SuccessMessages.GENERIC.ITEM_UPDATED_SUCCESSFULLY("Password"))



    } catch (err) {
        console.log("error in updateCustomerWalletPassword ", err)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Update customerWallet password"), 500)
    }
}


exports.addMintableWallet = async (
    blockchaindb, req, res) => {
    try {
        await wallet.addMintableWallet(blockchaindb, walletAddress)

    }
    catch (e) {
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("add mintable wallet fail"), 500)
    }

}



exports.storeAirdropNominatedWallet = async (blockchainDb, db, req, res) => {
    const { username, wallet } = req.body;
    if (!username) {
        return res.status(200).send({
            success: false,
            msg: 'username is required'
        });
    }

    if (!wallet) {
        return res.status(200).send({
            success: false,
            msg: 'wallet is required'
        });
    }

    blockchainDb.query(
        walletQueries.updateNominatedWallet,
        wallet,
        (err, _) => {
            if (err) {
                return res.status(200).send({
                    success: false,
                    msg: 'Unable to register nominated wallet',
                    error: err
                });
            }

            db.query(
                userQueries.updateToggleByUsername,
                [{ toggle_airdrop: 0 }, username],
                (err, _) => {
                    if (err) {
                        blockchainDb.query(
                            walletQueries.resetNominatedWallet,
                            wallet,
                            (err, _) => {
                                if (err) {
                                    return res.status(200).send({
                                        success: false,
                                        msg: 'Unable to register nominated wallet',
                                        error: err
                                    });
                                }
                            }
                        )
                    }

                    return res.status(200).send({
                        success: true,
                        msg: 'Registered nominated wallet successfully',
                    })
                }
            );
        }
    );
};



exports.validateAddress = async (req, res) => {
    const walletAddress = req.body.walletAddress;

    try {
        let isValid = encodeAddress(isHex(walletAddress) ? hexToU8a(walletAddress) : decodeAddress(walletAddress));

        return routeResponseWithData(res, true, "Account validated successsfully",
            { isValid: true }
            , 200)
    }
    catch (e) {
        console.log("error", e)
        return routeResponseWithData(res, true, "Account validated successsfully",
            { isValid: false }
            , 200)
    }
};

exports.generateSignature = async (req, res) => {
    const usi = req.body.usi;
    const address = req.body.address;
    const mnemonic_code = req.body.mnemonic
    console.log("data", usi, address, mnemonic_code)
    if (`${mnemonic_code}`.includes("string")) mnemonic_code = JSON.parse(mnemonic_code).string;

    try {



        const keyring = new Keyring({
            type: 'sr25519',

        });

        const alice = keyring.addFromUri(mnemonic_code);


        if (alice.address !== address) {

            return false;
        }
        const message = stringToU8a(JSON.stringify({ usiCount: usi, accountId: address }));
        const signature = alice.sign(message);
        var hash = u8aToHex(signature);

        const { isValid } = signatureVerify(message, signature, alice.address);
        if (isValid === true) {

            return routeResponseWithData(res, true, SuccessMessages.GENERIC.ITEM_GET_SUCCESSFULLY("Signature"),
                { hash: hash }
                , 200)

        }
        else {
            return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Signature generate"), 500)

        }

    }
    catch (e) {
        console.log("error", e)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Signature generate"), 500)
    }
};






exports.getWalletAddress = async (req, res) => {
    const key = req.body.privKey;
    try {
        const keyring = new Keyring({
            type: 'sr25519',
            ss58Format: 42
        })
        let address = keyring.addFromUri(key)

        if (address) {

            return routeResponseWithData(res, true, SuccessMessages.GENERIC.ITEM_GET_SUCCESSFULLY("Wallet address"),
                { address: address, isValid: true }
                , 200)
        }
    }
    catch (e) {
        console.log("eerr", e)
        return routeResponseWithData(res, true, "Your mnemonics are not valid",
            { address: null, isValid: false }
            , 400)

    }
};



