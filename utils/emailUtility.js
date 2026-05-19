// const nodeMailer = require('nodemailer')
// const config = require('../config')

// module.exports = {
//     mailOptions(to, subject, html) {
       
//         return {
//             from: config.otp.user, // sender address
//             to: to, // list of receivers
//             subject: subject + " - " + to, // Subject line
//             html: html //html body
//         }
//     },
//     transporter: nodeMailer.createTransport({
//         host: config.otp.host,
//         port: config.otp.port,
//         service: "Outlook365",
//         secure: true,
//         // service: config.otp.service,
//         auth: {
//             user: config.otp.user, // generated ethereal user
//             pass: config.otp.pass, // generated ethereal password
//         },
//         tls: {
//             rejectUnauthorized: false
//         }
//     }),
// }



const nodeMailer = require('nodemailer')
const config = require('../config')
const mailgunTransport = require('nodemailer-mailgun-transport')


const mailgunOptions = {
    auth: {
      api_key: config.otp.mailgun_api_key,
      domain: config.otp.mailgun_domian
    }
  }

  const transport = mailgunTransport(mailgunOptions)

module.exports = {
    mailOptions(to, subject, html) {
      //  console.log("Email data",to,subject, config.otp.mailgun_api_key,config.otp.mailgun_domian)

        return {
            from: config.otp.user, // sender address
            to: to, // list of receivers
            subject: subject + " - " + to, // Subject line
            html: html //html body
        }
    },
    transporter: nodeMailer.createTransport(transport),
}