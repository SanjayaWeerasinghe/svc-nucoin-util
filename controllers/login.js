const CryptoJS = require("crypto-js");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const config = require("../config");
const quries = require("../services/authQueries");
const userQueries = require('../services/userQueries');
const kycDocQueries = require("../services/kycDocQueries");
const walletQueries = require("../services/walletQueries");
const sendMessage = require("../services/messageService");
const authQueries = require("../services/authQueries");
import randomInt from "random-int";
var moment = require("moment");
const emailUtility = require("../utils/emailUtility");
const utils = require("../utils/randomTokenUtility");
const client = require("twilio")(
  config.message.twillioAccountSid,
  config.message.twillioAuthToken
);
// Login User
exports.login = async (db, kycdb, req, res) => {
  var user_name = req.body.email;
  var password = req.body.password;
  var admin = false;

  try {
    if (!user_name) {
      console.log("ok");
      return res.status(400).send({
        success: false,
        msg: "username required",
      });
    }
    if (!password) {
      return res.status(400).send({
        success: false,
        msg: "password required",
      });
    }

    db.query(quries.getUserByUserName, user_name, async function (error, user) {
      if (error) {
        return res.status(400).send({
          success: false,
          msg: "Unexpected error occurred",
          error,
        });
      } else if (user.length == 0) {
        return res.status(400).send({
          success: false,
          msg: "Invalid Credentials",
        });
      } else {
        if (user[0].isVerified == false) {
          return res.status(200).send({
            success: false,
            msg: "You account is inactive.Click the below verification link to verified your account.",
            phone: user[0].mobile_number,
          });
        }

        // check kyc toggle

        await config.admins.map((users) => {
          if (user[0].user_name == users) admin = true;
        });
        var hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);

        // const passwordIsValid = await bcrypt.compareSync(password, user[0].password);
        if (user[0].password === hash) {
          let toggleValue;

          try {
            let toggle = await getOtpToggle(
              kycdb,
              db,
              user[0].country_name,
              user[0].user_name
            );
            toggleValue = toggle;
          } catch (e) {
            console.log("eeee", e);
            return res.status(400).send({
              success: false,
              msg: "There is something wrong in getting toggle status",
            });
          }
          console.log("toggleValue", toggleValue);
          if (toggleValue == 1) {
            var utcMoment = moment.utc();
            var utcDate = new Date(utcMoment.format());
            //let secretToken = utils.random();
            const otpNumber = randomInt(100000, 999999);
            let beforeUpdateUser = user[0];

            try {
              db.query(
                "UPDATE users SET token = ?,otp_create_time = ?  WHERE `users`.`id` = ? ",
                [otpNumber, utcDate, user[0].id],
                async function (error, resultUser, fields) {
                  if (error) {
                    return res.status(400).json({
                      success: false,
                      msg: "Fail to send message due to some internal server issue",
                    });
                  } else {
                    try {
                      //send otp on phone and mobile
                      try {
                        await sendMessage(
                          user[0].mobile_number,
                          `Your otp verification number for nucoin is : ${otpNumber}  please verify this to complete the process`
                        );
                      } catch (e) {
                        //console.log("mobileIf");
                      }
                      try {
                        await emailUtility.transporter.sendMail(
                          emailUtility.mailOptions(
                            user[0].email,
                            config.otp.loginSubject,
                            config.otp.template.emailLoginOtp(otpNumber)
                          )
                        );
                      } catch (e) {
                        //  console.log("emailIf");
                      }

                      return res.status(200).send({
                        success: true,

                        phone: user[0].mobile_number,
                        email: user[0].email,
                        toggle_login_otp: 1,
                        admin: admin,
                      });
                    } catch (e) {
                      console.log("in this catch");
                      try {
                        db.query(
                          "UPDATE users SET  token = ?, otp_create_time = ?  WHERE `users`.`mobile_number` = ? ",
                          [
                            beforeUpdateUser.token,
                            beforeUpdateUser.create_time,
                            beforeUpdateUser.mobile_number,
                          ]
                        );
                        return res.status(400).json({
                          success: false,
                          msg: "Fail to send message due to some internal server issue",
                        });
                      } catch (e) {
                        return res.status(400).json({
                          success: false,
                          msg: "Fail to send message due to some internal server issue",
                        });
                      }
                    }
                  }
                }
              );
            } catch (e) {
              return res.status(400).send({
                success: true,
                msg: "message not sent, due to bad error",
              });
              // end try
            }
          } else {
            const jwtToken = jwt.sign(
              {
                email: req.body.email,
                // user_name: req.body.user_name,
                id: user[0].id,
                mobile_number: user[0].mobile_number,
              },
              config.JWT_SECRET_KEY,
              {
                expiresIn: config.SESSION_EXPIRES_IN,
              }
            );

            //get kyc status
            var kycStatus = [];
            await kycdb.query(
              kycDocQueries.getKycProgress,
              user_name,
              async function (error, results) {
                if (error) {
                  console.log("error", error);
                } else if (results.length > 0) {
                  kycStatus = results[0];
                }
                console.log("Kyc Status", kycStatus);
                console.log(
                  "Kyc Status",
                  req.body.email,
                  user[0].id,
                  user[0].mobile_number,
                  user_name
                );

                return res.status(200).send({
                  success: true,
                  admin: admin,
                  message: jwtToken,
                  msg: "login success",
                  data: {
                    email: user[0].user_name,
                    user_email: user[0].email,
                    firstname: user[0].firstname,
                    middle_name: user[0].middle_name,
                    lastname: user[0].lastname,
                    mobile_number: user[0].mobile_number,
                    account_status: user[0].account_status,
                    country: user[0].country_name,
                    kyc_status: kycStatus,
                  },
                });
              }
            );
          }
        } else {
          return res.status(400).send({
            success: false,
            msg: "Invalid Credentials",
          });
        }
      }
    });
  } catch (err) {
    console.log(err);
    return res.status(400).send({
      success: false,
      msg: "unexpected internal error",
      err,
    });
  }
};

exports.verifyOtpAndLogin = async (db, kycdb, req, res) => {
  console.log("i am hit thereefffffff");
  let token = req.body.token;
  let authValue = req.body.authValue;
  let authType = req.body.authType;
  var admin = false;

  if ((authType = "Phone")) {
    db.query(
      authQueries.phoneTokenIdentification,
      [token, authValue],
      async function (error, user) {
        console.log("token", token, authValue, authType);

        if (error) {
          console.log("Error", error);
          return res.status(400).send({
            success: false,
            msg: "unexpected error occured",
          });
        } else if (user.length == 0) {
          console.log("ffff");

          return res.status(400).send({
            success: false,
            msg: "invalid token",
          });
        } else if (user[0]) {
          var utcMoment = moment.utc();
          var utcDate = new Date(utcMoment.format());

          var diff =
            (utcDate.getTime() - user[0].otp_create_time.getTime()) / 1000;
          const diffInMinute = diff / 60;

          if (diffInMinute > config.otpExpireTime) {
            console.log("expiree");
            return res.status(400).send({
              success: false,
              msg: "Your otp code is expired.Click send again link below to get new otp",
            });
          }

          await config.admins.map((users) => {
            if (user[0].user_name == users) admin = true;
          });


          const jwtToken = jwt.sign(
            {
              email: user[0].email,
              // user_name: req.body.user_name,
              id: user[0].id,
              mobile_number: user[0].mobile_number,
            },
            config.JWT_SECRET_KEY,
            {
              expiresIn: config.SESSION_EXPIRES_IN,
            }
          );

          //get kyc status
          var kycStatus = [];
          await kycdb.query(
            kycDocQueries.getKycProgress,
            user[0].user_name,
            async function (error, results) {
              if (error) {
                console.log("error", error);
              } else if (results.length > 0) {
                kycStatus = results[0];
              }
              console.log("we reached there");
              console.log("Kyc Status otp", kycStatus);
              console.log(
                "Kyc Status otp",
                req.body.email,
                user[0].id,
                user[0].mobile_number,
                user[0].user_name
              );

              return res.status(200).send({
                success: true,
                admin: admin,
                message: jwtToken,
                data: {
                  email: user[0].user_name,
                  user_email: user[0].email,
                  country: user[0].country_name,
                  firstname: user[0].firstname,
                  middle_name: user[0].middle_name,
                  lastname: user[0].lastname,
                  mobile_number: user[0].mobile_number,
                  account_status: user[0].account_status,
                  kyc_status: kycStatus,
                },
              });
            }
          );
        }
      }
    );
  }
};

// Get Current User lasi
exports.user = async (db, req, res) => {
  console.log("querydat", req.query.username)
  db.query(
    quries.getUserByUserName,
    req.query.username,
    async function (error, user) {
      if (error) {
        return res.status(400).send({
          success: false,
          message: "unexpected error occured",
          error,
        });
      } else if (user.length == 0) {
        return res.status(400).send({
          success: false,
          message: "No User found",
        });
      } else {
        return res.status(200).send({
          success: true,
          message: user[0],
        });
      }
    }
  );
};


exports.userMiner = async (db, req, res) => {
  console.log("querydat", req.user.email)
  db.query(
    quries.getUserByUserName,
    req.user.email,
    async function (error, user) {
      if (error) {
        console.log("error",error)
        return res.status(400).send({
          success: false,
          message: "unexpected error occured",
          error,
        });
      } else if (user.length == 0) {
        return res.status(400).send({
          success: false,
          message: "No User found",
        });
      } else {
        return res.status(200).send({
          success: true,
          message: user[0],
        });
      }
    }
  );
};

// get user for admin panel
exports.useradmin = async (db, blockchainDb, backofficeDbUser, req, res) => {
  const {
    username,
    firstName,
    lastName,
    middleName,
    country,
    mobileNumber,
    gender,
    email,
    accountStatus,
    isVerified,
    minerFeesReceived,
    kycStatus,
  } = req.body;

  const wildcardForEmptyField = '###';

  const valuesToFilterRowsOn = [];
  if (username) {
    username === wildcardForEmptyField ?
        valuesToFilterRowsOn.push(`(u.user_name is null or u.user_name like "")`) :
        valuesToFilterRowsOn.push(`u.user_name like "${username}"`);
  }
  if (firstName) {
    firstName === wildcardForEmptyField ?
        valuesToFilterRowsOn.push(`(u.first_name is null or u.first_name like "")`) :
        valuesToFilterRowsOn.push(`u.first_name like "${firstName}"`);
  }
  if (middleName) {
    middleName === wildcardForEmptyField ?
        valuesToFilterRowsOn.push(`(u.middle_name is null or u.middle_name like "")`):
        valuesToFilterRowsOn.push(`u.middle_name like "${middleName}"`);
  }
  if (lastName) {
    lastName === wildcardForEmptyField ?
        valuesToFilterRowsOn.push(`(u.last_name is null or u.last_name like "")`) :
        valuesToFilterRowsOn.push(`u.last_name like "${lastName}"`);
  }
  if (country) {
    country === wildcardForEmptyField ?
        valuesToFilterRowsOn.push(`(u.country_name is null or u.country_name like "")`) :
        valuesToFilterRowsOn.push(`u.country_name like "${country}"`);
  }
  if (gender) {
    gender === wildcardForEmptyField ?
        valuesToFilterRowsOn.push(`(u.gender is null or u.gender like "")`) :
        valuesToFilterRowsOn.push(`u.gender like "${gender}"`);
  }
  if (mobileNumber) {
    mobileNumber === wildcardForEmptyField ?
        valuesToFilterRowsOn.push(`(u.mobile_number is null or u.mobile_number like "")`) :
        valuesToFilterRowsOn.push(`u.mobile_number like "${mobileNumber}"`);
  }
  if (email) {
    email === wildcardForEmptyField ?
        valuesToFilterRowsOn.push(`(u.email is null or u.email like "")`) :
        valuesToFilterRowsOn.push(`u.email like "${email}"`);
  }
  if (accountStatus) {
    accountStatus === wildcardForEmptyField ?
        valuesToFilterRowsOn.push(`(u.account_status is null or u.account_status like "")`) :
        valuesToFilterRowsOn.push(`u.account_status like "${accountStatus}"`);
  }
  if (isVerified) {
    isVerified === wildcardForEmptyField ?
        valuesToFilterRowsOn.push(`(u.isVerified is null or u.isVerified like "")`) :
        valuesToFilterRowsOn.push(`u.isVerified like "${isVerified}"`);
  }
  if (minerFeesReceived) {
    minerFeesReceived === wildcardForEmptyField ?
        valuesToFilterRowsOn.push(`(u.miner_fees_received is null or u.miner_fees_received like "")`) :
        valuesToFilterRowsOn.push(`u.miner_fees_received like "${minerFeesReceived}"`);
  }

  // Checking for null and undefined only because we need to consider 0 are true value
  if ((!isNaN(parseInt(kycStatus)) && parseInt(kycStatus) >= 0) || kycStatus === wildcardForEmptyField) {
    kycStatus === wildcardForEmptyField ?
        valuesToFilterRowsOn.push(`(kvp.kyc_status is null or kvp.kyc_status like "")`) :
        valuesToFilterRowsOn.push(`kvp.kyc_status like "${kycStatus}"`);
  }

  const whereClause = valuesToFilterRowsOn.join(' AND ');

  if (!whereClause) {
    return res.status(200).send({
      success: false,
      msg: 'No search field is provided',
    });
  }

  backofficeDbUser.query(
      userQueries.getUsersUsingWildcard2(whereClause),
      (error, users) => {
        if (error) {
          return res.status(400).send({
            success: false,
            message: 'Unexpected error occurred',
            error,
          });
        }

        if (users.length === 0) {
          return res.status(200).send({
            success: false,
            message: 'No User found',
          });
        }

        /*
           First process user data in following format.
           [
             {
               user_id_1: {
                 user 1 data
               }
             },
             {
               user_id_2: {
                 user 2 data
               }
             },
           ]
         */
        const usersData = users.map(user => {
          return {
            [user.id]: { ...user },
          }
        });

        return res.status(200).send({
          success: true,
          message: 'Fetched users successfully',
          data: usersData,
        });
      });
};

// get user for kyc panel
exports.userForKycPanel = async (db, blockchainDb, req, res) => {
  const { username } = req.params;

  if (!username) {
    return res.status(400).send({
      success: false,
      msg: "Invalid username",
    });
  }

  db.query(quries.getUserByUserName, username, async function (error, user) {
    if (error) {
      return res.status(400).send({
        success: false,
        message: 'Unexpected error occurred',
        error,
      });
    } else if (user.length == 0) {
      return res.status(400).send({
        success: false,
        message: "No User found",
      });
    } else {
      blockchainDb.query(
          walletQueries.getMintableWalletAddressByUsername,
          username,
          (err, result) => {
            if (err) {
              // if error, just return user info, ignore wallet info
              return res.status(200).send({
                success: true,
                message: user[0],
              });
            }

            // Add mintable wallet address to user info
            return res.status(200).send({
              success: true,
              message: {
                ...user[0],
                mintable_wallet_address: result[0].account_id,
              },
            });
          }
      );
    }
  });
};

// get user using email
exports.userForAdminPanelUsingEmail= async (db, req, res) => {
  const { email } = req.params;

  if (!email) {
    return res.status(400).send({
      success: false,
      msg: "email is required",
    });
  }

  db.query(quries.getUsersEmail, email, (error, user) => {
    if (error) {
      return res.status(200).send({
        success: false,
        message: 'Unexpected error occurred. Please try again',
        error,
      });
    }

    if (user.length === 0) {
      return res.status(200).send({
        success: false,
        message: "No User found",
      });
    }

    return res.status(200).send({
      success: true,
      message: user[0],
    });

  });
};


exports.optVerificationLogin = async (db, kycdb, req, res) => {
  console.log("hit to login");
  var user_name = req.body.email;
  var password = req.body.password;
  var admin = false;

  try {
    // otp existance

    db.query(quries.getUserByUserName, user_name, async function (error, user) {
      if (error) {
        return res.status(400).send({
          success: false,
          msg: "Unexpected error occurred",
          error,
        });
      } else {
        await config.admins.map((users) => {
          if (user[0].user_name == users) admin = true;
        });
        var hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);

        // const passwordIsValid = await bcrypt.compareSync(password, user[0].password);
        if (user[0].password === hash) {
          const jwtToken = jwt.sign(
            {
              email: req.body.email,
              // user_name: req.body.user_name,
              id: user[0].id,
              mobile_number: user[0].mobile_number,
            },
            config.JWT_SECRET_KEY,
            {
              expiresIn: config.SESSION_EXPIRES_IN,
            }
          );

          //get kyc status
          var kycStatus = [];
          await kycdb.query(
            kycDocQueries.getKycProgress,
            user_name,
            async function (error, results) {
              if (error) {
                console.log("error", error);
              } else if (results.length > 0) {
                kycStatus = results[0];
              }

              return res.status(200).send({
                success: true,
                admin: admin,
                message: jwtToken,
                data: {
                  email: user[0].user_name,
                  user_email: user[0].email,
                  firstname: user[0].firstname,
                  middle_name: user[0].middle_name,
                  lastname: user[0].lastname,
                  mobile_number: user[0].mobile_number,
                  account_status: user[0].account_status,
                  kyc_status: kycStatus,
                  toggle_kyc: user[0].toggle_kyc,
                },
              });
            }
          );

          // return res.status(200).send({
          //     success: true,
          //     admin: admin,
          //     message: jwtToken,
          //     data : {
          //         email : user[0].user_name,
          //         user_email : user[0].email,
          //         firstname : user[0].firstname,
          //         middle_name : user[0].middle_name,
          //         lastname : user[0].lastname,
          //         mobile_number : user[0].mobile_number,
          //         account_status : user[0].account_status,
          //         kyc_status : kycStatus
          //     }
          // });
        } else {
          return res.status(400).send({
            success: false,
            msg: "Invalid Credentials",
          });
        }
      }
    });
  } catch (err) {
    console.log(err);
    return res.status(400).send({
      success: false,
      msg: "unexpected internal error",
      err,
    });
  }
};

async function getOtpToggle(kyc_db, db, userCountry, userName) {
  return new Promise(function (resolve, reject) {
    // check toggle value from the platform
    try {
      kyc_db.query(
        `select toggle_login_otp from workflow_toggle`,
        function (error, result, fields) {
          if (error) {
            reject("There is something wrong in getting toggle status");
            return;
          } else {
            if (result[0].toggle_login_otp === 0) {
              resolve(0);
            } else {
              try {
                db.query(
                  `select toggle_login_otp from country where country_name="${userCountry}"`,
                  function (error, resultCountry, fields) {
                    if (error) {
                      reject(
                        "There is something wrong in getting toggle status"
                      );
                    } else {
                      if (resultCountry[0].toggle_login_otp === 0) {
                        resolve(0);
                      } else {
                        // resolve(1);

                        try {
                          db.query(
                            `select toggle_login_otp from users where user_name="${userName}"`,
                            function (error, resultUser, fields) {
                              if (error) {
                                reject(
                                  "There is something wrong in getting toggle status"
                                );
                              } else {
                                if (resultUser[0].toggle_login_otp === 0) {
                                  console.log("i am in user if");

                                  resolve(0);
                                } else {
                                  resolve(1);
                                }
                              }
                            }
                          );
                        } catch (e) {
                          reject(
                            "There is something wrong in getting toggle status"
                          );
                        }
                      }
                    }
                  }
                );
              } catch (e) {
                reject("There is something wrong in getting toggle status");
              }
            }
            // get country toggle
          }
        }
      );
    } catch (e) {
      reject("There is something wrong in getting toggle status");
    }
  });
}

async function getUserByUsername(db, user_name) {
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from users where user_name = "${user_name}"`,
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

exports.loginNft = async (db, kycdb, req, res) => {
  var user_name = req.body.email;

  var admin = false;

  try {
    db.query(quries.getUserByUserName, user_name, async function (error, user) {
      if (error) {
        return res.status(400).send({
          success: false,
          msg: "Unexpected error occurred",
          error,
        });
      } else {
        var kycStatus = [];
        await kycdb.query(
          kycDocQueries.getKycProgress,
          user_name,
          async function (error, results) {
            if (error) {
              console.log("error", error);
            } else if (results.length > 0) {
              kycStatus = results[0];
            }

            const jwtToken = jwt.sign(
              {
                email: req.body.email,
                // user_name: req.body.user_name,
                id: user[0].id,
                mobile_number: user[0].mobile_number,
              },
              config.JWT_SECRET_KEY,
              {
                expiresIn: config.SESSION_EXPIRES_IN,
              }
            );

            return res.status(200).send({
              success: true,
              admin: admin,
              message: jwtToken,
              msg: "login success nft",
              data: {
                email: user[0].user_name,
                user_email: user[0].email,
                firstname: user[0].firstname,
                middle_name: user[0].middle_name,
                lastname: user[0].lastname,
                mobile_number: user[0].mobile_number,
                account_status: user[0].account_status,
                country: user[0].country_name,
                kyc_status: kycStatus,
              },
            });
          }
        );
      }
    });
  } catch (err) {
    console.log(err);
    return res.status(400).send({
      success: false,
      msg: "unexpected internal error",
      err,
    });
  }
};
