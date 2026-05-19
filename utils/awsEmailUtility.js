const nodeMailer = require('nodemailer')
const config = require('../config')
const aws = require('aws-sdk');

aws.config.update({
    accessKeyId: config.otp.user,
    secretAccessKey: config.otp.pass,
    region: 'ap-southeast-2'
});

module.exports = {

    mailOptions(to, subject, html) {
        return {
            from: config.otp.senderAddress, // sender address
            to: to, // list of receivers
            subject: subject + to, // Subject line
            html: html //html body
        }
    },
    transporter: nodeMailer.createTransport({
        SES: new aws.SES({
            apiVersion: '2010-12-01'
        })
    }),
}