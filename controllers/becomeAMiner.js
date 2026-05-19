const userWalletQuerie = require('../services/walletQueries');
const { user } = require('./login');
const CryptoJS = require("crypto-js");
const axios = require('axios');
const config = require('../config');
const moment = require('moment');
const {uuid} = require("uuidv4");
const commanDbMethods = require("../dbMethod/common");

exports.getAccountDetails = async (db, req, res) => {

    try {
        const listAccounts = await commanDbMethods.getAccountDetails(db);
        
        res.send({ 
            data: listAccounts
        });
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}

exports.getBankDetails = async (db, req, res) => {

    try {
        const listBankAccountDetails = await commanDbMethods.getBankAccountDetails(db);
        
        res.send({ 
            data: listBankAccountDetails
        });
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}

