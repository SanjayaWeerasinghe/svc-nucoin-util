const emailUtility = require("../utils/emailUtility");
const config = require("../config");

exports.sendFailedToTransferCoinsEmail = async (req, res) => {
  const {
    recipient_email,
    coins,
    username,
  } = req.body;

  if (!recipient_email) {
    return res.status(400).send({
      success: false,
      msg: 'Recipient email is required'
    })
  }

  if (!coins) {
    return res.status(400).send({
      success: false,
      msg: 'Coins is required'
    })
  }

  if (!username) {
    return res.status(400).send({
      success: false,
      msg: 'Username is required'
    })
  }

  if (isNaN(coins)) {
    return res.status(400).send({
      success: false,
      msg: 'Coins must be a number'
    });
  }

  try {
    emailUtility.transporter.sendMail(
      emailUtility.mailOptions(
        recipient_email,
        config.otp.transferCoinsFailEmailSubject,
        config.otp.template.emailForCoinsTransferFailed(coins, username),
      ),
      async (error, info) => {
        if (error) {
          return res.status(400).send({
            success: false,
            msg: "Failed to send email. Please try again later",
          });
        }

        return res.status(200).send({
          success: true,
          msg: "Email is sent",
        });

      }
    );
  }
  catch (e) {
    return res.status(400).send({
      success: false,
      msg: "Failed to send email. Please try again later",
    });
  }
};
