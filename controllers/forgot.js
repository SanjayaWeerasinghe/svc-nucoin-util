const bcrypt = require("bcryptjs");
const config = require("../config");
const emailUtility = require("../utils/emailUtility");
const utils = require("../utils/randomTokenUtility");
const authQueries = require("../services/authQueries");
import randomInt from "random-int";
var moment = require("moment");
const { user } = require("./login");
const sendMessage = require("../services/messageService");

const CryptoJS = require("crypto-js");
const client = require("twilio")(
  config.message.twillioAccountSid,
  config.message.twillioAuthToken
);
// Forgot password email generation
exports.forgotPassword = async (db, req, res) => {
  console.log("re", req.body)

  var email = req.body.email;

  if (!email) {
    return res.status(400).send({
      success: false,
      message: "email required",
    });
  }
  try {
    // check user with this email exist or not
    let utcMoment = moment.utc();
    let utcDate = new Date(utcMoment.format());
    //let secretToken = utils.random();
    const otpNumber = randomInt(100000, 999999);

    db.query(authQueries.getUsersEmail, email, async function (error, user) {
      if (error) {
        return res.status(400).send({
          success: false,
          message: "unexpected error occur!",
          error,
        });
      } else if (user.length == 0) {
        console.log("should heree")
        return res.status(400).send({
          success: false,
          message: "No User found against this email",
        });
      } else {
        if (user[0].isVerified == false) {
          return res.status(400).send({
            success: false,
            message: "Your account is deactivated",
          });
        }

        let beforeUpdateUser = user[0];
        db.query(
          "UPDATE users SET forgot = ? , token = ?,otp_create_time = ?  WHERE `users`.`id` = ? ",
          [1, otpNumber, utcDate, user[0].id],
          function (err, forgot) {
            if (forgot) {
              let emailText;
              let emailSubject;
              if (req.body.typeOfForget === "USERNAME") {
                emailText = config.otp.template.emailForgotHtmlUsername(
                  otpNumber,
                  user[0].user_name
                );
                emailSubject = config.otp.forgetUsernameSubject;
              } else if (req.body.typeOfForget === "PASSWORD") {
                emailText = config.otp.template.emailForgotHtmlOtp(
                  otpNumber,
                  user[0].user_name
                );
                emailSubject = config.otp.forgotSubject;
              }
              emailUtility.transporter.sendMail(
                emailUtility.mailOptions(email, emailSubject, emailText),
                async (error, info) => {
                  if (error) {
                    try {
                      db.query(
                        "UPDATE users SET forgot = ?,token = ?, otp_create_time = ?  WHERE `users`.`email` = ? ",
                        [
                          beforeUpdateUser.forget,
                          beforeUpdateUser.token,
                          beforeUpdateUser.create_time,
                          beforeUpdateUser.email,
                        ]
                      );
                    } catch (e) { }

                    return res.status(400).json({
                      success: false,
                      message:
                        "Fail to send email due to some internal server issue",
                    });
                  } else {
                    return res.status(200).send({
                      success: true,
                      message:
                        "Forgot password email sent, please check your email.",
                    });
                  }
                }
              );
            } else {
              return res.status(400).send({
                success: true,
                message: "message not sent, due to bad error",
              });
            }
          }
        );
      }
    });
  } catch (err) {
    return res.status(500).send({
      success: false,
      message: "unexpected internal error",
      err,
    });
  }
};

// Update password after confirming email
exports.updatePassword = async (db, req, res) => {
  try {
    var password = req.body.password;
    var password2 = req.body.password2;
    let authValue = req.body.authValue;
    //var accessToken = req.body.accessToken;

    if (!password) {
      return res.status(400).send({
        success: false,
        msg: "password required",
      });
    }

    if (!password2) {
      return res.status(400).send({
        success: false,
        msg: "confirm password required",
      });
    }
    if (password != password2) {
      return res.status(400).send({
        success: false,
        msg: "password not match",
      });
    }

    if (password.length < 6) {
      return res.status(400).send({
        success: false,
        msg: "password must be greater than 6 character",
      });
    }
    const hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);

    try {
      let user = await getUserByAuth(db, authValue);

      if (user.length !== 0) {
        // update the password

        try {
          await updateUserById(db, user[0].id, hash);
          return res.status(200).send({
            success: true,
            msg: "Password updated successfully",
          });
        } catch (e) {
          return res.status(400).send({
            success: false,
            msg: "There is some internal server issue",
          });
        }
      } else {
        return res.status(400).send({
          success: true,
          msg:
            "Sorry! due to some reason we are unable to update password.We suggest you to repeat the process again.",
        });
      }
    } catch (e) {
      console.log("error", e);
      return res.status(400).send({
        success: false,
        msg: "There is some internal server issue",
      });
    }
  } catch (e) {
    console.log("error", e);
    return res.status(400).send({
      success: false,
      msg: "There is some  server issue",
    });
  }

  // now password hash
  // check user exist against the auth value

  // try {
  //   db.query(authQueries.getToken, accessToken, async function (error, user) {
  //     if (error) {
  //       return res.status(400).send({
  //         success: false,
  //         message: "unexpected error occur",
  //       });
  //     } else if (user.length == 0) {
  //       return res.status(400).send({
  //         success: false,
  //         message: "invalid token--",
  //       });
  //     } else {
  //       //const hash = bcrypt.hashSync(password, 8);
  //       const hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
  //       db.query(
  //         "UPDATE users SET forgot = ? , password = ? , token = ? WHERE `users`.`id` = ? ",
  //         [0, hash, null, user[0].id],
  //         function (err, forgot) {
  //           if (forgot) {
  //             emailUtility.transporter.sendMail(
  //               emailUtility.mailOptions(
  //                 user[0].email,
  //                 config.otp.passwordChangedSubject,
  //                 config.otp.template.emailUpdatePasswordHtml()
  //               ),
  //               async (error, info) => {
  //                 if (error) {
  //                   return res.status(400).json({
  //                     success: false,
  //                     error: error,
  //                   });
  //                 } else {
  //                   return res.status(200).send({
  //                     success: true,
  //                     message: "Password changed successfully",
  //                   });
  //                 }
  //               }
  //             );
  //           } else {
  //             return res.status(400).send({
  //               success: true,
  //               message: "password not changed, due to bad error",
  //             });
  //           }
  //         }
  //       );
  //     }
  //   });
  // } catch (e) {
  //   return res.status(500).json({
  //     message: "something bad happened" + e,
  //     success: false,
  //   });
  // }
};

// Forget password on phone

exports.forgotPasswordOnPhone = async (db, req, res) => {
  var phone = req.body.mobileNumber;


  if (!phone) {
    return res.status(400).send({
      success: false,
      message: "phone required",
    });
  }

  let actualPhone;

  // check if user exist against this phone number
  try {
    actualPhone = await client.lookups.v1
      .phoneNumbers(phone)
      .fetch({ countryCode: "US" });
  } catch (e) {
    // check phone exist in db or not
    let mobileNumber = await getUserByPhone(db, phone);

    if (mobileNumber.length !== 0) {
      return res.status(400).send({
        success: false,
        // message:
        // "Your mobile not matched with our format of phone on signup please choose emil for reset password.",
        message:
          "This latest update allows users to recover password through both phone and e-mail. The users who had signed up before this phone number verification we recommend you to choose e-mail option to recover their account.",
      });
    } else {

      return res.status(400).send({
        success: false,
        message: "Phone number is invalid",
      });
    }
  }
  actualPhone = actualPhone.phoneNumber;
  console.log("actuval phone", actualPhone)


  try {
    var utcMoment = moment.utc();
    var utcDate = new Date(utcMoment.format());

    //let secretToken = utils.random();
    const otpNumber = randomInt(100000, 999999);
    let beforeUpdateUser;
    db.query(
      authQueries.getUserByMobileNumber,
      actualPhone,
      async function (error, user) {
        if (error) {
          console.log("error", error);
          return res.status(400).send({
            success: false,
            message: "unexpected error occur!",
            error,
          });
        } else if (user.length == 0) {
          return res.status(400).send({
            success: false,
            message: "No User found against this phone",
          });
        } else {
          if (user[0].isVerified == false) {
            return res.status(400).send({
              success: false,
              message: "Your account is deactivated",
            });
          }

          beforeUpdateUser = user[0];
          db.query(
            "UPDATE users SET forgot = ? , token = ?,otp_create_time = ?  WHERE `users`.`id` = ? ",
            [1, otpNumber, utcDate, user[0].id],
            async function (err, forgot) {
              if (forgot) {
                try {
                  if (req.body.typeOfForget === "USERNAME") {
                    await sendMessage(
                      actualPhone,
                      `Your username is : ${user[0].user_name}`
                    );
                  } else if (req.body.typeOfForget === "PASSWORD") {
                    await sendMessage(
                      actualPhone,
                      `For the completion of reset password process Your otp token is:  ${otpNumber}.`
                    );
                  }

                  return res.status(200).send({
                    success: true,
                    message:
                      "Forgot password message sent, please check your phone.",
                    phone: actualPhone,
                  });
                } catch (e) {
                  console.log("message", message);
                  //delete the user incase message send fail
                  //back to previous stage
                  try {
                    db.query(
                      "UPDATE users SET forgot = ?,token = ?, otp_create_time = ?  WHERE `users`.`mobile_number` = ? ",
                      [
                        beforeUpdateUser.forget,
                        beforeUpdateUser.token,
                        beforeUpdateUser.create_time,
                        beforeUpdateUser.mobile_number,
                      ]
                    );
                  } catch (e) { }

                  return res.status(400).json({
                    success: false,
                    message:
                      "Fail to send message due to some internal server issue",
                  });
                }
              } else {
                return res.status(400).send({
                  success: true,
                  message: "message not sent, due to bad error",
                });
              }
            }
          );
        }
      }
    );
  } catch (err) {
    return res.status(500).send({
      success: false,
      message: "unexpected internal error",
      err,
    });
  }
};

// Update password and verify otp

exports.updatePasswordAndVerifyOtp = async (db, req, res) => {
  try {

    var password = req.body.password;
    var password2 = req.body.password2;
    let otpToken = req.body.otpToken;



    if (!password) {
      return res.status(400).send({
        success: false,
        message: "password required",
      });
    }

    if (!password2) {
      return res.status(400).send({
        success: false,
        message: "confirm password required",
      });
    }
    if (password != password2) {
      return res.status(400).send({
        success: false,
        message: "password not match",
      });
    }

    if (password.length < 6) {
      return res.status(400).send({
        success: false,
        message: "password must be greater than 6 character",
      });
    }
    const hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);

    try {
      let user = await getUserByOtpToken(db, otpToken);

      if (user.length !== 0) {


        try {
          await updateUserById(db, user[0].id, hash);
          return res.status(200).send({
            success: true,
            message: "Password updated successfully",
          });
        } catch (e) {
          return res.status(400).send({
            success: false,
            message: "There is some internal server issue",
          });
        }
      } else {
        return res.status(400).send({
          success: true,
          message:
            "Sorry!Please enter the right otp code",
        });
      }
    } catch (e) {
      console.log("error", e);
      return res.status(400).send({
        success: false,
        msg: "There is some internal server issue",
      });
    }
  } catch (e) {
    console.log("error", e);
    return res.status(400).send({
      success: false,
      msg: "There is some  server issue",
    });
  }
};


///

// Verify token of registering user
exports.verifyToken = async (db, req, res) => {
  const token = req.params.token;
  if (!token) {
    return res.status(400).send({
      success: false,
      message: "invalid token",
    });
  }
  try {
    db.query(authQueries.getToken, token, async function (error, user) {
      if (error) {
        return res.status(400).send({
          success: false,
          message: "unexpected error occur",
        });
      } else if (user.length == 0) {
        return res.status(400).send({
          success: false,
          message: "invalid token",
        });
      } else {
        if (user[0].forgot == 1) {
          db.query(
            "UPDATE users SET forgot = ? WHERE `users`.`id` = ? ",
            [0, user[0].id],
            function (err, user) {
              if (user) {
                return res.status(200).send({
                  success: true,
                  message:
                    "Token Verified, Please redirect to update password screen",
                });
              } else {
                return res.status(400).send({
                  success: true,
                  message: "invalid token updation, due to bad error",
                });
              }
            }
          );
        } else {
          return res.status(400).send({
            success: true,
            message: "Please apply for forgot password again.",
          });
        }
      }
    });
  } catch (err) {
    return res.status(500).send({
      success: false,
      message: "unexpected internal error",
      err,
    });
  }
};

async function getUserByAuth(db, authValue) {
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from users where email = "${authValue}" OR  mobile_number = "${authValue}"`,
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

async function getUserByOtpToken(db, otpToken) {
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from users where token = "${otpToken}"`,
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

async function updateUserById(client, userId, hash) {
  console.log("userId", userId, hash);

  return new Promise(function (resolve, reject) {
    client.query(
      `UPDATE users SET token = '',forgot = '${0}',password='${hash}' WHERE id = ${userId}`,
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

async function getUserByPhone(db, mobile_number) {

  return new Promise(function (resolve, reject) {
    db.query(
      `select * from users where mobile_number = "${mobile_number}"`,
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
