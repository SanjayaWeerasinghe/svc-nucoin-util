const config = require('../config');
const emailUtility = require('../utils/emailUtility');
const authQueries = require('../services/authQueries');


// Register new user
exports.register = async (
    db, req, res) => {

    try {

        await db.query(authQueries.getUsers, req.user.email, async function (error, results) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    msg: "error occured",
                    error
                });
            } else {
                let createTime = new Date().toLocaleDateString()
                var users = {
                    "id": req.user.id,
                    "rate": config.initialTokenRate,
                    "create_time": createTime,
                    "char_date": createTime
                }

                db.query(authQueries.insertTrxData, users, async function (error, result) {
                    if (!error) {
                        try {
                            let parts = createTime.split('-', 3);
                            let partOneAddition = parts[0] + "" + parts[1] + "" + parts[2]
                            let uniqueCode = partOneAddition + '-' + req.user.id + '-' + result.insertId


                            emailUtility.transporter.sendMail(emailUtility.mailOptions(req.user.email, config.otp.eoiSubject, config.otp.template.emailForInvestor(results[0].firstname, uniqueCode)), async (error, info) => {
                                if (error) {
                                    await authQueries.deleteTransaction(req.user.email)
                                    console.log(error)
                                    return res.status(400).send({
                                        success: true,
                                        msg: "unexpected error occured, please try again"
                                    });
                                } else {
                                    // Show message here to email send and verify
                                    console.log('Message sent: %s', info.messageId);
                                    emailUtility.transporter.sendMail(emailUtility.mailOptions(config.admin, config.otp.eoiSubject, config.otp.template.emailForAdmin(results[0].firstname, uniqueCode, results[0].mobile_number)), async (error, info) => {
                                        if (!error) {
                                            return res.status(200).send({
                                                success: true,
                                                msg: "eoi registered successfully, Please check email to verify",
                                                uniqueCode: uniqueCode
                                            });

                                        } else {
                                            return res.status(400).send({
                                                success: true,
                                                msg: "email to admin not able to sent"
                                            });
                                        }
                                    })

                                }
                            });

                        } catch (e) {
                            return res.status(500).send({
                                success: false,
                                msg: e
                            });
                        }
                    }

                });

            }
        });
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: "user not registered due to internal error"
        });
    }
}

exports.getUniqueEoiCode = async (db, req, res) => {
    const uniqueCode = req.body.token;
    if (!uniqueCode) {
        return res.status(400).send({
            success: false,
            msg: "unique code required"
        });
    }
    try {
        db.query(authQueries.getEoiByUniqueCode, uniqueCode, async function (error, user) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    message: "unexpected error occured"
                });
            } else {
                return res.status(200).send({
                    success: true,
                    message: user[0]
                });
            }
        })
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: " internal error"
        });
    }
}

exports.updateValuesByAdmins = async (db, req, res) => {
    const rate = req.body.rate;
    const purchaseAmount = req.body.purchaseAmount;
    const numberOfCoins = req.body.numberOfCoins;
    const uniqueCode = req.body.uniqueCode;
    let admin = false;

    if (!uniqueCode) {
        return res.status(400).send({
            success: false,
            msg: "unique code required"
        });
    }
    if (!rate) {
        return res.status(400).send({
            success: false,
            msg: "rate required"
        });
    }
    if (!purchaseAmount) {
        return res.status(400).send({
            success: false,
            msg: "purchase Amount required"
        });
    }
    if (!numberOfCoins) {
        return res.status(400).send({
            success: false,
            msg: "number Of Coins required"
        });
    }
    await config.admins.map(user => {
        if (req.user.email == user) admin = true
    })

    // var uniqueCodeParsed = uniqueCode.replace(/(\d{8})(\d{2})(\d{2})/, "$1-$2-$3-$4-$5");
    var parts = uniqueCode.split('-', 3);
    let partOneAddition = parts[0].replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3");
    var uniqueCodeParsed = parts[0] + "-" + parts[1] + "-" + parts[2]
    console.log(partOneAddition)
    console.log(uniqueCodeParsed)

    if (!admin) {
        return res.status(400).send({
            success: false,
            msg: "its a admin protected route, you are not authorized"
        });
    }

    try {
        await db.query(authQueries.getUserById, parts[1], async function (error, user) {
            if (error) {
                return res.status(400).send({
                    success: false,
                    message: "unexpected error occured, user not found"
                });
            } else if (user.length == 0) {
                return res.status(400).send({
                    success: false,
                    message: "user not found, or invalid unique code"
                });
            } else {
                db.query(authQueries.getEoiByUniqueCode, [partOneAddition, parts[1], parts[2]], async function (error, eoi) {
                    if (error) {
                        return res.status(400).send({
                            success: false,
                            message: "unexpected error occured, unique code not found"
                        });
                    } else if (eoi.length == 0) {
                        return res.status(400).send({
                            success: false,
                            message: "unique code not found"
                        });
                    } else {
                        db.query(authQueries.updateValuesForPurchaseTokens, [rate, numberOfCoins, purchaseAmount, partOneAddition, parts[1], parts[2]], async function (error, result) {
                            if (!error) {
                                console.log(eoi)

                                emailUtility.transporter.sendMail(emailUtility.mailOptions(user[0].email, config.otp.investmentSuccessSubject, config.otp.template.emailForInvestorEoiVerfication(user[0].firstname, uniqueCode, numberOfCoins, purchaseAmount)), async (error, info) => {
                                    if (!error) {
                                        return res.status(200).send({
                                            success: true,
                                            msg: "eoi updated successfully, payment email sent to investor",
                                        });
                                    } else {
                                        return res.status(400).send({
                                            success: true,
                                            msg: "email to investor not able to sent"
                                        });
                                    }
                                })

                            } else
                                return res.status(400).send({
                                    success: true,
                                    msg: "unexpected error occured, unable to update records"
                                });
                        })
                    }
                })
            }
        })
    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: "internal error"
        });
    }
}

exports.getTotalInvestmentCount = async (db, req, res) => {

    try {

        db.query(authQueries.getTotalInvestmentByAdminModel, async function (error, tokens) {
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

                // let totalInvestment = 0;
                // await tokens.map(resp => {
                //     totalInvestment += resp.cost_amount;
                // })
                return res.status(200).send({
                    success: true,
                    message: tokens[0]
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