const config = require("../config");
const client = require("twilio")(
  config.message.twillioAccountSid,
  config.message.twillioAuthToken
);

const sendMessage = async (phone, msg) => {
 
  try {
    const message = await client.messages.create({
      from: config.message.twillioPhoneNumber,
      to: phone,
      body: msg,
    });

    return message;
  } catch (e) {
    throw e;
  }
};
module.exports = sendMessage;
