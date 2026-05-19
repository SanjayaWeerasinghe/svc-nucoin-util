const userWalletQuerie = require('../../services/walletQueries');
import constant from "../../constants/constant";

const { user } = require('./../login');
const CryptoJS = require("crypto-js");
const axios = require('axios');
const config = require('../../config');
const moment = require('moment');
const { uuid } = require("uuidv4");
const s3bucket = require('../s3bucket');
const commanDbMethods = require("../../dbMethod/common");
const wallet = require("../../dbMethod/wallet");


const { mnemonicValidate } = require('@polkadot/util-crypto');
const { Keyring } = require('@polkadot/api');
const bigDecimal = require('js-big-decimal');
const {decrypt} = require('../../utils/utils')
const keyring = new Keyring({
    type: 'sr25519',
    ss58Format: 42,
});

const api = global.api;

exports.getUserProfilePicture = async (db, req, res) => {

    try {

        const profile = await commanDbMethods.getPurchaserProfileByUserName(db, req.params.username);

        if (!profile) res.status(404).send('User not found!');

        const id = JSON.parse(profile.document_file_path).filename;

        res.writeHead(200, { 'Content-Type': 'image/jpeg' });

        const objectStream = s3bucket.getObject({ Key: `upload/card/${id}` }).createReadStream();

        objectStream.on('error', (e) => {
            console.log('profile image s3 bucket => ', e)
        })

        objectStream.pipe(res);
    } catch (err) {
        console.log(err)
        return res.status(500).send({
            success: false,
            msg: `unable to get profile image! ${err}`
        });
    }
}

exports.getUserProfile = async (db, customerDb, req, res) => {

    try {
        const profile = await commanDbMethods.getPurchaserProfileByUserName(db, req.params.username);

        if (!profile) res.status(404).send('User not found!');

        const customerNameDetails = await commanDbMethods.getUserProfileName(customerDb, req.params.username);

        if (customerNameDetails) {
            profile.first_name = customerNameDetails.first_name;
            profile.middle_name = customerNameDetails.middle_name;
            profile.last_name = customerNameDetails.last_name;
        }

        res.send({
            profile: profile
        });

    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}

exports.getProductItems = async (db, req, res) => {

    try {

        const { filter } = req.query;

        let products = [];

        if (!filter) products = await commanDbMethods.getProductDetailList(db);
        else products = await commanDbMethods.getProductDetailListByCategory(db, filter);

        let categories = await commanDbMethods.getCategoryListing(db);

        categories = await Promise.all(categories.map(({ category }) => category));

        products = await Promise.all(products.map(_ => ({ ..._, resource_url: JSON.parse(_.resource_url).url })));

        res.send({
            products: products,
            categories: categories,
            category: filter || 'all'
        });
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}

exports.checkoutPayment = async (db, req, res) => {

    try {
        const { username, items, pin, terminal_wallet } = req.body;
        const customerCard = await commanDbMethods.getCustomerPaymentCard(db, username);

        if (!customerCard) return res.status(404).send('User not found!');
        else {

            let decryptedKey = null;
            
            try {
                decryptedKey = decrypt(customerCard.private_key, pin);
            } catch(e) {}

            if(!decryptedKey) return res.status(400).send({ success: false, msg: 'Invalid pin!' });

            const amountToSend = await getTotalAmountToSend(items);

            const response = await submitTxn(decryptedKey, terminal_wallet , amountToSend);

            if(response.blockHash) {
                commanDbMethods.insertCardDetails(db, { user_name: username, purchased_items: JSON.stringify(items), amount: amountToSend });
            }

            res.status(200).send(response);
        }
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}

const getBalance = async function (address) {

    try {
        const {
            data: balance
        } = await api.query.system.account(address);
        return bigDecimal.divide((balance.free), 10 ** 18);
    } catch (e) { return false; }
}

const getTotalAmountToSend = async function (items) {

    try {
        let sum = 0;
        await Promise.all(items.map(item => {
           sum +=item.price;
           return sum;
        }))

        return sum;

    } catch (e) { return 0; }
}

async function submitTxn(secret, public_address, total_amount) {
    const newPair = keyring.addFromUri(secret);
    const now = await api.query.timestamp.now();
    const balance = await getBalance(newPair.address)

    if (balance <= total_amount) return ({message: "insufficient balance to make payment"});
    else {
        const blockHash = await new Promise(async (resolve, reject) => {
            const transferObject = {}
            await api.tx.balances.transfer(public_address.trim(" "), bigDecimal.multiply(10 ** 18, (total_amount)))//bigInt(body.amount).multiply(10 ** 18)['value'])
                .signAndSend(newPair, async ({ events = [], status }) => {
                    if (status.isInBlock) {
                        transferObject.blockHash = status.asInBlock.toHex()
                    } else if (status.isFinalized) {
                        events.forEach(async ({ phase, event: { data, method, section } }) => {
                            transferObject.data = {
                                from: newPair.address,
                                to: public_address,
                                amount: `${total_amount} NUC`
                            }
                            transferObject.timestamp = parseInt(now)
                            });
                        resolve(transferObject)
                    }
                });
        })
        return blockHash
    }
}