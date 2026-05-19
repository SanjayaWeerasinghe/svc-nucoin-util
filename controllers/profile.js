const config = require('../config');
const quries = require('../services/authQueries');



exports.purchaseToken = async (db, req, res) => {
    var amountIn = req.body.amountIn;

    if (!amountIn) {
        return res.status(400).send({
            success: false,
            msg: "amount in usd required"
        });
    }
    try {
        db.query(quries.getUsers, req.user.email, async function (error, user) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    message: "unexpected error occured",
                    error
                });
            } else if (user.length == 0) {
                return res.status(400).send({
                    success: false,
                    message: "No User found"
                });
            } else {

                var transaction = {
                    "id": req.user.id,
                    "rate": config.initialTokenRate,
                    "amountIn": amountIn,
                    "amountOut": amountIn / config.initialTokenRate,
                }

                let inserted = await db.query(quries.insertTransaction, transaction);
                if (inserted !== undefined) {
                    return res.status(200).send({
                        success: true,
                        message: 'token purchased'
                    });
                } else {
                    return res.status(400).send({
                        success: false,
                        message: 'unable to purchase tokens'
                    });
                }
            }
        })
    } catch (err) {
        return res.status(500).send({
            success: false,
            message: 'internal server error',
            err
        });
    }
}


exports.getTotalTokensCount = async (db, req, res) => {

    try {
        db.query(quries.getUsers, req.user.email, async function (error, user) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    message: "unexpected error occured",
                    error
                });
            } else if (user.length == 0) {
                return res.status(400).send({
                    success: false,
                    message: "No User found"
                });
            } else {

                db.query(quries.getTotalTokens, req.user.id, async function (error, tokens) {
                    if (error) {
                        return res.status(400).send({
                            success: false,
                            message: "unexpected error occured",
                            error
                        });
                    } else if (tokens.length == 0) {
                        return res.status(400).send({
                            success: false,
                            message: 0
                        });
                    } else {
                        let mytokens = 0;
                        await tokens.map(resp => {
                            mytokens += resp.amountOut;
                        })
                        return res.status(200).send({
                            success: true,
                            message: mytokens
                        });
                    }
                })
            }
        })
    } catch (err) {
        return res.status(500).send({
            success: false,
            message: 'internal server error',
            err
        });
    }
}

exports.getTotalInvestmentCount = async (db, req, res) => {

    try {

        db.query(quries.getTotalInvestment, async function (error, tokens) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    message: "unexpected error occured",
                    error
                });
            } else if (tokens.length == 0) {
                return res.status(400).send({
                    success: false,
                    message: 0
                });
            } else {
                
                let totalInvestment = 0;
                await tokens.map(resp => {
                    totalInvestment += resp.amountIn;
                })
                return res.status(200).send({
                    success: true,
                    message: totalInvestment
                });
            }
        })
    } catch (err) {
        return res.status(500).send({
            success: false,
            message: 'internal server error',
            err
        });
    }
}