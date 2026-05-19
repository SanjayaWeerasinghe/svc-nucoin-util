const userWalletQuerie = require('../services/walletQueries');
const { user } = require('./login');
const CryptoJS = require("crypto-js");
const axios = require('axios');
const config = require('../config');
const moment = require('moment');
const {uuid} = require("uuidv4");

exports.getUserWalletDetails = async (
    db, req, res) => {
    var user_name = req.body.user_name;

    var id = req.user.id;

    try {
        if (!user_name) {
            return res.status(400).send({
                success: false,
                msg: "user_name required"
            });
        }

        await db.query(userWalletQuerie.getCustomerWalletByUsername, user_name, async function (error, results) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured",
                    error
                });
            } else if (results.length > 0) {
                return res.status(200).send({
                    success: true,
                    results: results,
                });
            } else {
                return res.status(400).send({
                    success: false,
                    msg: "No data found"
                });
            }
        });
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}



exports.addMintableWallet = async (
    db, req, res) => {

    var user_name = req.body.user_name;
    var Account_Id = req.body.Account_Id;


    try {

        if (!user_name) {
            return res.status(400).send({
                success: false,
                msg: "user_name required"
            });
        }

        if (!Account_Id) {
            return res.status(400).send({
                success: false,
                msg: "Account_Id required"
            });
        }

        await db.query(userWalletQuerie.addMintableWallet, Account_Id, async function (error, results) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured",
                    error
                });
            } else {
                return res.status(200).send({
                    success: true,
                    msg: "Wallet successfully mintable.",
                });
            }
        });
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}

exports.platform_miner_register = async (
    db, req, res) => {

    var userName = req.body.userName;
    var accountId = req.body.accountId;
    var category = req.body.category;
    const walletData = {
        user_name: userName,
        account_id: accountId,
        category: category,
        update_time: null
    }

    try {

        if (!userName) {
            return res.status(400).send({
                success: false,
                msg: "userName required"
            });
        }

        if (!accountId) {
            return res.status(400).send({
                success: false,
                msg: "accountId required"
            });
        }

        if (!category) {
            return res.status(400).send({
                success: false,
                msg: "category required"
            });
        }

        await db.query(userWalletQuerie.getPlatformMiner, [userName, accountId], async function (error, results) {

            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured",
                    error
                });
            } else if (results.length > 0 && results[0].user_name == userName) {
                return res.status(200).send({
                    success: false,
                    msg: "UserName Already Registered! Try New UserName.",
                });
            } else if (results.length > 0 && results[0].account_id == accountId) {
                return res.status(200).send({
                    success: false,
                    msg: "AccountId Already Registered! Try New AccountId.",
                });
            } else {

                await db.query(userWalletQuerie.addPlatformMiner, walletData, async function (error, results) {
                    if (error) {
                        return res.status(400).send({
                            success: false,
                            msg: "error occured",
                            error
                        });
                    } else {
                        return res.status(200).send({
                            success: true,
                            msg: "Wallet successfully registered.",
                        });
                    }
                });

            }
        });
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}

exports.checkUserWallte = async (
    db, req, res) => {

    var user_name = req.body.user_name;

    try {

        if (!user_name) {
            return res.status(400).send({
                success: false,
                msg: "user_name required"
            });
        }

        await db.query(userWalletQuerie.checkUserWallte, user_name, async function (error, results) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured",
                    error
                });
            } else if (results.length > 0) {
                return res.status(200).send({
                    success: true,
                    total_wallet: results.length
                });
            } else {
                return res.status(200).send({
                    success: false,
                    msg: "Wallet not created yet."
                });
            }
        });

    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}



exports.checkUserWalletPassword = async (
    db, req, res) => {
    var user_name = req.body.user_name;
    var password = req.body.password;
    var address = req.body.address;
    try {

        if (!user_name) {
            return res.status(400).send({
                success: false,
                msg: "user_name required"
            });
        }

        if (!password) {
            return res.status(400).send({
                success: false,
                msg: "password required"
            });
        }

        if (!address) {
            return res.status(400).send({
                success: false,
                msg: "address required"
            });
        }

        await db.query(userWalletQuerie.checkUserWalletPassword, [user_name, address], async function (error, results) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured",
                    error
                });
            } else if (results.length > 0) {

                var hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);

                if (results[0].wallet_password == hash) {
                    return res.status(200).send({
                        success: true,
                        msg: "User wallet is verified."
                    });
                }
                else {
                    return res.status(200).send({
                        success: false,
                        msg: "User wallet is not verified.."
                    });
                }

            } else {
                return res.status(200).send({
                    success: false,
                    msg: "Wallet not created yet."
                });
            }
        });

    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}





exports.checkUserWalletAddress = async (
    db, req, res) => {

    var user_name = req.body.user_name;
    var address = req.body.address;

    try {

        if (!user_name) {
            return res.status(400).send({
                success: false,
                msg: "user_name required"
            });
        }

        if (!address) {
            return res.status(400).send({
                success: false,
                msg: "address required"
            });
        }

        await db.query(userWalletQuerie.checkUserWalletAddress, [user_name, address], async function (error, results) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured",
                    error
                });
            } else if (results.length > 0) {
                return res.status(200).send({
                    success: true,
                    usi: 20,
                    msg: "User wallet is verified."
                });

            } else {
                return res.status(200).send({
                    success: false,
                    msg: "Wallet not created yet."
                });
            }
        });

    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}







exports.updateMintSession = async (
    db, req, res) => {

    var user_name = req.body.user_name;
    var address = req.body.address;
    var mint_time = new Date();
    console.log("mint_time", mint_time)
  
    try {

        if (!user_name) {
            return res.status(400).send({
                success: false,
                msg: "user_name required"
            });
        }

        if (!address) {
            return res.status(400).send({
                success: false,
                msg: "address required"
            });
        }

        await db.query(userWalletQuerie.updateMintSession, [mint_time, address], async function (error, results) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured",
                    error
                });
            } else {
                return res.status(200).send({
                    success: true,
                    msg: "Mint session updated successfull"
                });
            }
        });

    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}

//api to update user wallet password
exports.updateCustomerWalletPassword = async (
    db, req, res) => {

    var username = req.body.username;
    var account_id = req.body.account_id;
    var newPassword = req.body.newPassword;
    try {

        if (!username) {
            return res.status(400).send({
                success: false,
                msg: "user_name required"
            });
        }

        if (!account_id) {
            return res.status(400).send({
                success: false,
                msg: "address required"
            });
        }

        if (!newPassword) {
            return res.status(400).send({
                success: false,
                msg: "newPassword required"
            });
        }

        await db.query(userWalletQuerie.checkUserWalletPassword, [username, account_id], async function (error, results) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured",
                    error
                });
            } else if (results.length > 0) {
                var userWalletData = results;
                //if wallet exist then update the password
                var hash = CryptoJS.SHA256(newPassword).toString(CryptoJS.enc.Hex);

                await db.query(userWalletQuerie.updateCustomerWalletPassword, [hash, account_id], async function (error, results) {
                    if (error) {
                        return res.status(400).send({
                            success: false,
                            msg: "error occured",
                            error
                        });
                    } else {
                        return res.status(200).send({
                            success: false,
                            msg: "Wallet password updated successfully.",
                            data: userWalletData
                        });
                    }
                });
            }
        });

    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: `unable to get user wallet data due to internal error :${err}`
        });
    }
}

exports.getUserWalletDetailsByWalletAddress = async (db, req, res) => {
    const { address } = req.params;

    if (!address) {
        return res.status(400).send({
            success: false,
            msg: 'Address is required'
        });
    }

    if (!req.headers['authorization']) {
        return res.status(403).send({
            success: false,
            msg: 'Token is required',
        });
    }

    // Here first get balance of the wallet of the user from user services api
    let balanceResponse;
    try {
        balanceResponse = await axios.get(
            `${config.urls.userServicesApiUrl}/v1/bc/wallet/balance/${address}`,
            {
                headers: {
                    authorization: req.headers['authorization'],
                }
            }
        );
    } catch (e) {
        return res.status(500).send({
            success: false,
            msg: 'Unable to get wallet balance',
            error: e
        });
    }

    const { data } = balanceResponse;

    try {
        await db.query(
            userWalletQuerie.getCustomerWalletByWalletAddress,
            address,
            (err, results) => {
                if (err) {
                    return res.status(200).send({
                        success: false,
                        msg: 'Unable to get wallet mint able status. Rest of data is present.',
                        error: err,
                        data,
                    });
                }

                if (!results || !Array.isArray(results) || !results.length > 0) {
                    return res.status(200).send({
                        success: false,
                        msg: 'No wallet found. Rest of data is present',
                        data,
                    });
                }

                const { mintable_wallet } = results[0];

                data.mintable_wallet = mintable_wallet;

                return res.status(200).send({
                    success: true,
                    msg: 'Fetched details successfully',
                    data,
                });
            }
        );
    } catch (e) {
        return res.status(500).send({
            success: false,
            msg: 'Unable to fetch wallet mint able details. Rest of data is present.',
            error: e,
            data,
        });
    }
};

exports.getUserWalletsDetailsByUsername = async (db, req, res) => {
    const { username } = req.params;

    if (!username) {
        return res.status(400).send({
            success: false,
            msg: 'Username is required'
        });
    }

    if (!req.headers['authorization']) {
        return res.status(403).send({
            success: false,
            msg: 'Token is required',
        });
    }

    let walletAddresses = [];
    let walletsResponse = {};
    try {
        await db.query(
            userWalletQuerie.getCustomerWalletsByUsername,
            username,
            async (err, results) => {
                if (err) {
                    return res.status(200).send({
                        success: false,
                        msg: 'Unable to get wallets details',
                        error: err,
                    });
                }

                if (!results || !Array.isArray(results) || !results.length > 0) {
                    return res.status(200).send({
                        success: false,
                        msg: 'No wallet(s) found.',
                    });
                }

                results.forEach(wallet => {
                    const walletId = wallet.account_id;
                    walletAddresses.push(walletId);
                    walletsResponse[walletId] = { mintable_wallet: wallet.mintable_wallet };
                });

                await Promise.all(walletAddresses.map(async address => {
                    try {
                        const balanceResponse = await axios.get(
                            `${config.urls.userServicesApiUrl}/v1/bc/wallet/balance/${address}`,
                            {
                                headers: {
                                    authorization: req.headers['authorization'],
                                }
                            }
                        );

                        walletsResponse[address] = {
                            ...walletsResponse[address],
                            ...balanceResponse.data
                        };
                    } catch (e) {
                        return res.status(500).send({
                            success: false,
                            msg: 'Unable to get wallets details',
                            error: e
                        });
                    }
                }));

                return res.status(200).send({
                    success: true,
                    msg: 'Fetched wallets details successfully',
                    data: walletsResponse
                });
            }
        );
    } catch (e) {
        return res.status(500).send({
            success: false,
            msg: 'Unable to fetch wallet details.',
            error: e,
        });
    }
};

exports.getUserWalletsDetailsByUsernameForAdmin = async (db, req, res) => {
    const { username } = req.params;

    if (!username) {
        return res.status(400).send({
            success: false,
            msg: 'Username is required'
        });
    }

    let walletAddresses = [];
    let walletsResponse = {};

    db.query(
        userWalletQuerie.getCustomerWalletsByUsername,
        username,
        async (err, results) => {
            if (err) {
                return res.status(200).send({
                    success: false,
                    msg: 'Unable to get wallets details',
                    error: err,
                });
            }

            if (!results || !Array.isArray(results) || !results.length > 0) {
                return res.status(200).send({
                    success: false,
                    msg: 'No wallet(s) found.',
                });
            }

            results.forEach(wallet => {
                const walletId = wallet.account_id;
                walletAddresses.push(walletId);
                walletsResponse[walletId] = {
                    mintable_wallet: wallet.mintable_wallet,
                    category: wallet.category,
                };
            });

            await Promise.all(walletAddresses.map(async address => {
                try {
                    const balanceResponse = await axios.get(
                        `${config.urls.userServicesApiUrl}/v1/bc/wallet/balance-v2/${address}`,
                        {
                            headers: {
                                authorization: req.headers['authorization'],
                            }
                        }
                    );

                    walletsResponse[address] = {
                        ...walletsResponse[address],
                        ...balanceResponse.data
                    };
                } catch (e) {
                    return res.status(500).send({
                        success: false,
                        msg: 'Unable to get wallets details',
                        error: e
                    });
                }
            }));

            return res.status(200).send({
                success: true,
                msg: 'Fetched wallets details successfully',
                data: walletsResponse
            });
        }
    );
};

exports.getUserWalletsByUsernameForTransfer = async (db, req, res) => {
    const { username } = req.params;

    if (!username) {
        return res.status(400).send({
            success: false,
            msg: 'Username is required'
        });
    }

    db.query(
        userWalletQuerie.getCustomerWalletsByUsername,
        username,
        async (err, results) => {
            if (err) {
                return res.status(200).send({
                    success: false,
                    msg: 'Unable to get wallets details',
                    error: err,
                });
            }

            if (!results || !Array.isArray(results) || !results.length > 0) {
                return res.status(200).send({
                    success: false,
                    msg: 'No wallet(s) found.',
                });
            }

            return res.status(200).send({
                success: true,
                msg: 'Fetched wallets details successfully',
                wallets: results.map(result => {
                    return {...result, id: uuid()}
                })
            });
        }
    );
};

exports.transferWallet = async (db, req, res) => {
    const { wallets, receiverUsername } = req.body;

    if (!Array.isArray(wallets)) {
        return res.status(200).send({
            success: false,
            msg: 'wallets array is required'
        });
    }

    if (!wallets.length) {
        return res.status(200).send({
            success: false,
            msg: 'At least one wallet address is required wallet array'
        });
    }

    if (!receiverUsername) {
        return res.status(200).send({
            success: false,
            msg: 'receiverUsername is required'
        });
    }

    db.beginTransaction(err => {
        if (err) {
            return res.status(200).send({
                success: false,
                msg: 'Unable to transfer wallets. Please check network tab for error',
                error: err
            });
        }

        const where = `account_id in ('${wallets.join("','")}')`;

        db.query(
            userWalletQuerie.transferWallets(where),
            [receiverUsername],
            (transferWallerError, _) => {
                if (transferWallerError) {
                    db.rollback(() => {
                        return res.status(200).send({
                            success: false,
                            msg: 'Unable to update customer wallets',
                            error: transferWallerError
                        });
                    });
                }

                db.query(
                    userWalletQuerie.updatePlatformMinerUsername(where),
                    [receiverUsername],
                    (platformMinerUpdateError, _) => {
                        if (platformMinerUpdateError) {
                            db.rollback(() => {
                                return res.status(200).send({
                                    success: false,
                                    msg: 'Unable to platform miner records',
                                    error: platformMinerUpdateError
                                });
                            });
                        }

                        db.commit(commitError => {
                            if (commitError) {
                                db.rollback(() => {
                                    return res.status(200).send({
                                        success: false,
                                        msg: 'Unable to complete transfer wallets transaction',
                                        error: commitError
                                    });
                                });
                            }

                            return res.status(200).send({
                                success: true,
                                msg: 'Transferred wallets successfully',
                            });
                        });
                    }
                );
            }
        );
    });
}

exports.getUsernameByWalletAddress = async (db, req, res) => {
    const { wallet_address } = req.params;

    if (!wallet_address) {
        return res.status(400).send({
            success: false,
            msg: 'Wallet address is required in url'
        });
    }

    db.query(
        userWalletQuerie.getCustomerWalletByWalletAddress,
        wallet_address,
        (err, result) => {
            if (err) {
                return res.status(400).send({
                    success: false,
                    msg: 'Unable to get username by wallet address',
                    error: err
                });
            }

            if (!(result && Array.isArray(result) && result.length > 0)) {
                return res.status(400).send({
                    success: false,
                    msg: 'Unable to get username by wallet address. No row found',
                });
            }

            if (!result[0] || !result[0].user_name) {
                return res.status(400).send({
                    success: false,
                    msg: 'Unable to get username by wallet address. No row found',
                });
            }

            res.status(200).send({
                success: true,
                msg: 'Fetched username successfully by wallet address',
                data: {
                    username: result[0].user_name,
                }
            })
        }
    );
}

exports.getEODRewardProcessingInfo = async (blockchainDb_backoffice_user, req, res) => {
    const {
        username,
        firstName,
        lastName,
        mobileNumber,
        accountDescription,
        email,
        accountID,
        startDate,
        endDate,
    } = req.body;


    const valuesToFilterRowsOn = [];
    if (username) {
        valuesToFilterRowsOn.push(`u.user_name like "${username}"`);
    }
    if (firstName) {
        valuesToFilterRowsOn.push(`u.first_name like "${firstName}"`);
    }
    if (lastName) {
        valuesToFilterRowsOn.push(`u.last_name like "${lastName}"`);
    }
    if (mobileNumber) {
        valuesToFilterRowsOn.push(`u.mobile_number like "${mobileNumber}"`);
    }
    if (email) {
        valuesToFilterRowsOn.push(`u.email like "${email}"`);
    }
    if (accountID) {
        valuesToFilterRowsOn.push(`rp.account_id like "${accountID}"`);
    }
    if (accountDescription) {
        valuesToFilterRowsOn.push(`rp.account_desc like "${accountDescription}"`);
    }
    if (startDate && endDate) {
        valuesToFilterRowsOn.push(`date(rp.create_time) >= "${startDate}" AND date(rp.create_time) <= "${endDate}"`);
    }

    const whereClause = valuesToFilterRowsOn.join(' AND ');

    if (!whereClause) {
        return res.status(200).send({
            success: false,
            msg: 'No search field is provided'
        });
    }


    blockchainDb_backoffice_user.query(
        userWalletQuerie.getEODRewardProcessingInfo(whereClause),
        (err, result) => {
            if (err) {
                return res.status(400).send({
                    success: false,
                    msg: 'Unable to fetch EOD reward info',
                    error: err
                });
            }

            if (!result || !Array.isArray(result) || result.length < 1) {
                return res.status(200).send({
                    success: false,
                    msg: 'No record found',
                    error: err
                });
            }

            const distinctUserNames = new Set(result.map(r => r.user_name));

            // If results belong to different users then simply return results
            // otherwise we also need to perform missing dates logic
            if (distinctUserNames.size > 1) {
                return res.status(200).send({
                    success: true,
                    isResultSetSingleton: false,
                    msg: 'Fetched reward info successfully',
                    results: result
                });
            }

            const existingDatesHashMap = {};

            result.map(r => existingDatesHashMap[r.create_time.toDateString()] = true);

            let {
                account_id,
                email,
                first_name,
                last_name,
                mobile_number,
                user_name,
                category,
            } = result[0];

            const minDate = result[result.length - 1].create_time;

            const missingResults = [];
            const numberOfDays = moment().diff(minDate, 'days');

            let currentDate = moment();
            for (let i = 0; i < numberOfDays; i++) {
                /* If date is not present in existingDatesHashMap then it means this day is missed so
                    show it as missing day in user's reward processing info
                 */
                if (!(existingDatesHashMap[currentDate.toDate().toDateString()])) {
                    missingResults.push({
                        user_name: user_name,
                        first_name: first_name,
                        last_name: last_name,
                        email: email,
                        mobile_number: mobile_number,
                        category: category,
                        // Todo: replace below 'id' with unique id later
                        id: uuid(),
                        process_id: null,
                        account_desc: null,
                        process_desc: null,
                        account_id: account_id,
                        current_balance: null,
                        reward_value: null,
                        block_id: null,
                        block_hash: null,
                        create_time: currentDate.toISOString(),
                        source_block_hash: null
                    })
                }

                currentDate = currentDate.subtract(1, 'days');
            }

            let completeRecord = [...result, ...missingResults];

            completeRecord.sort((a, b) => {
                const firstDate = Date.parse(a.create_time);
                const secondDate = Date.parse(b.create_time);
                return secondDate - firstDate;
            });

            return res.status(200).send({
                success: true,
                isResultSetSingleton: true,
                msg: 'Fetched reward info successfully',
                results: completeRecord
            });
        }
    );
};

exports.addEODMissingRewardInfo = async (blockchainDb_backoffice_user, req, res) => {
    const {
        create_time,
        account_id,
        process_description,
        account_description,
        balance,
    } = req.body;

    if (!create_time) {
        return res.status(400).send({
            success: false,
            msg: 'create_time is required.',
        })
    }

    if (!account_id) {
        return res.status(400).send({
            success: false,
            msg: 'account_id is required.',
        })
    }

    if (!account_description) {
        return res.status(400).send({
            success: false,
            msg: 'account_description is required.',
        })
    }

    if (!process_description) {
        return res.status(400).send({
            success: false,
            msg: 'process_description is required.',
        })
    }

    if (!balance) {
        return res.status(400).send({
            success: false,
            msg: 'updated_balance is required.',
        })
    }

    blockchainDb_backoffice_user.query(
        userWalletQuerie.addEODMissingRewardInfo,
        [
            account_description,
            process_description,
            account_id,
            25.92, // Reward value
            balance, // Current Balance
            0, // Block Id is not nullable so using 0 as default value
            '-', // Block hash is not nullable so using - as default value
            create_time
        ],
        (err, _) => {
            if (err) {
                return res.status(400).send({
                    success: false,
                    msg: 'Unable to post eod reward compensation but coins got transferred to user',
                })
            }

            return res.status(200).send({
                success: true,
                msg: 'EOD Reward compensated successfully',
            })
        }
    );
};

exports.getPlatformMinersInfo = async (blockchainDb_backoffice_user, req, res) => {
    const {
        username,
        accountId,
        category,
        usiLimit,
    } = req.body;

    const valuesToFilterRowsOn = [];

    if (username) {
        valuesToFilterRowsOn.push(`user_name like '${username}'`);
    }

    if (accountId) {
        valuesToFilterRowsOn.push(`account_id like '${accountId}'`);
    }

    if (category) {
        valuesToFilterRowsOn.push(`category like '${category}'`);
    }

    if (usiLimit || usiLimit == 0) {
        valuesToFilterRowsOn.push(`usi_limit like '${usiLimit}'`);
    }

    const whereClause = valuesToFilterRowsOn.join(' AND ');

    if (!whereClause) {
        return res.status(200).send({
            success: false,
            msg: 'Please provided at least one more value from username, accountId, category, or usiLimit'
        });
    }

    blockchainDb_backoffice_user.query(
        userWalletQuerie.getPlatformMinersInfo(whereClause),
        (err, result) => {
            if (err) {
                return res.status(400).send({
                    success: false,
                    msg: 'Unable to fetch platform miners info',
                    error: err
                });
            }

            return res.status(200).send({
                success: true,
                msg: 'Fetched platform miners info successfully',
                results: result
            });
        }
    );
}

exports.getPlatformMinerBookingInfo = async (blockchainDb_backoffice_user, req, res) => {
    const {
        username,
        category,
    } = req.body;

    const valuesToFilterRowsOn = [];

    if (username) {
        valuesToFilterRowsOn.push(`user_name like '${username}'`);
    }

    if (category) {
        valuesToFilterRowsOn.push(`category like '${category}'`);
    }

    const whereClause = valuesToFilterRowsOn.join(' AND ');

    blockchainDb_backoffice_user.query(
        userWalletQuerie.getPlatformMinerBookingInfo(whereClause),
        (err, result) => {
            if (err) {
                return res.status(400).send({
                    success: false,
                    msg: 'Unable to fetch platform miner booking info',
                    error: err
                });
            }

            return res.status(200).send({
                success: true,
                msg: 'Fetched platform miner booking info successfully',
                results: result
            });
        }
    );
}
