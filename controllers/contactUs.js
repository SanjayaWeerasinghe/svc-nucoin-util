import { insertContactUsData } from '../services/authQueries';

const authQueries = require('../services/authQueries');
const config = require('../config')
const emailUtility = require('../utils/emailUtility');
const emailValidator = require("email-validator");
const { parse } = require('json2csv');
const moment = require('moment');

// Register new user
exports.contactUs = async (

    db, req, res) => {
    var email = req.body.email;
    var name = req.body.name;
    var mobileNumber = req.body.mobileNumber;
    var message = req.body.message;
    //console.log("hit ther sdsadae")

    try {

        if (!name) {
            //console.log("hit there1")
            return res.status(400).send({
                success: false,
                msg: "name required"
            });
        }

        if (!email) {
            //console.log("hit there2")
            return res.status(400).send({
                success: false,
                msg: "email required"
            });
        }

        if (!emailValidator.validate(email)) {
            //console.log("hit there3")
            return res.status(400).send({
                success: false,
                msg: "Email not valid"
            });
        }
        if (!mobileNumber) {
           // console.log("hit there4")
            return res.status(400).send({
                success: false,
                msg: "mobile number required"
            });
        }
        if (!message) {
           // console.log("hit there4")
            return res.status(400).send({
                success: false,
                msg: "message required"
            });
        }
        if (message.length > 500) {
            //console.log("hit there4")
            return res.status(400).send({
                success: false,
                msg: "message should be no longer than 500 characters."
            });
        }

        var contactDetails = {
            "name": name,
            "mobile_number": mobileNumber,
            "email": email,
            "message": message,
        }
        // insert data into table
        try {
            let resultBack = await insertContactUs(db, contactDetails)
            if (resultBack.affectedRows) {
                let subject
                const myEmail = await getPlatformEmail(db)

                for (var i = 0; i < myEmail.length; i++) {
                    let receipent = myEmail[i].email
                    subject = myEmail[i].email_subject
                    emailUtility.transporter.sendMail(emailUtility.mailOptions(receipent, subject, config.otp.template.emailForAdminContact(contactDetails.name, contactDetails.email, contactDetails.mobile_number, contactDetails.message)), async (error, info) => {
                        if (error) {
                            //success = false
                            console.log(error)
                            return res.status(400).send({
                                success: true,
                                msg: "unexpected error occured, please try again"
                            });
                        } else {
                            //  success = true
                           // console.log("reached ther result")
                            //  emailSend == true


                        }
                    });

                }

                return res.status(200).send({
                    success: true,
                    msg: "Contact registered successfully "

                });

            }
            else {
                return res.status(400).send({
                    success: true,
                    msg: "unexpected error occured, "

                });
            }


        }
        catch (e) {
            console.log("resultBack error", e)
            return res.status(400).send({
                success: true,
                msg: "unexpected error occured, "
            });

        }



    } catch (err) {
        return res.status(500).send({
            success: false,
            msg: "contact us data not registered due to internal error"
        });
    }
}

// Download contact us data in a csv file
exports.contactUsCSV = async (db, req, res) => {
    const {
        start_date,
        end_date
    } = req.params;

    let isDateRangeGiven = !!(start_date && end_date);

    await db.query(
        isDateRangeGiven ? authQueries.getDefinedContactUsData : authQueries.getAllContactUsData,
        isDateRangeGiven ? [start_date, end_date] : null,
        (err, result) => {
            if (err) {
                return res.status(200).send({
                    success: false,
                    msg: 'Unable to fetch contact us data',
                });
            }

            if (!(result && Array.isArray(result))) {
                return res.status(200).send({
                    success: false,
                    msg: 'Unable to fetch contact us data',
                });
            }
            const header = ['ID', 'Name', 'Mobile Number', 'Email', 'Message', 'Time'];
            const fieldsToExtractFromData = ['contact_id', 'name', 'mobile_number', 'email', 'message', 'create_time'];

            const data = parse(result, { fields: fieldsToExtractFromData })

            const fileName = isDateRangeGiven ?
                `Contact-Us-${start_date}&${end_date}` :
                `Contact-Us-data-${moment().toISOString()}`;

            res.attachment(fileName);
            res.status(200).send(data);
        }
    );
};



async function getPlatformEmail(db, mobile_number) {

    return new Promise(function (resolve, reject) {
        db.query(
            `select email,email_subject from email_recipients where email_category in ('Customer_Inquiry') and status = 'ACTIVE' AND platform_source = 'NUCOIN'`,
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


export const insertContactUs = (db, userDetails) => {
    return new Promise(function (resolve, reject) {
        db.query(
            `INSERT INTO contact (name,mobile_number,email,message) VALUES
		 ("${userDetails.name}", "${userDetails.mobile_number}", "${userDetails.email}",

		 "${userDetails.message}"
		 )`,
            function (error, result, fields) {
                if (error) {
                    console.log("Error is", error)
                    reject(error)
                    return
                }
                console.log("result is", result)
                resolve(result);
            }
        )
    })
}