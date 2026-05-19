const moment = require("moment");
const { getMinerFeesStatusString } = require("../utils/utils");
const userQuerie = require("../services/userQueries");
const walletQueries = require('../services/walletQueries');
const { getMaxListeners } = require("../utils/connection");
const jwt = require("jsonwebtoken");
const config = require("../config");
const axios = require("axios");
const CryptoJS = require("crypto-js");

exports.updateUser = async (db, req, res) => {
  var firstname = req.body.firstname;
  var middle_name = req.body.middle_name;
  var lastname = req.body.lastname;
  var mobile_number = req.body.mobile_number;

  var id = req.user.id;

  try {
    if (!firstname) {
      return res.status(400).send({
        success: false,
        msg: "firstname required",
      });
    }
    if (!middle_name) {
      return res.status(400).send({
        success: false,
        msg: "middlename required",
      });
    }
    if (!lastname) {
      return res.status(400).send({
        success: false,
        msg: "lastname required",
      });
    }
    if (!mobile_number) {
      console.log(mobile_number);
      return res.status(400).send({
        success: false,
        msg: "mobile number required",
      });
    }
    await db.query(
      userQuerie.getUserDetails,
      id,
      async function (error, results) {
        if (error) {
          return res.status(400).send({
            success: false,
            msg: "error occured",
            error,
          });
        } else if (results.length > 0) {
          try {
            //update user data log here
            db.query(
              userQuerie.insertUserHistoryLog,
              {
                firstname: results[0].firstname,
                middle_name: results[0].middle_name,
                lastname: results[0].lastname,
                mobile_number: results[0].mobile_number,
                email: results[0].email,
                isVerified: results[0].isVerified,
                password: results[0].password,
                token: results[0].token,
                forgot: results[0].forgot,
                account_status: results[0].account_status,
                create_time: new Date(),
              },
              function (err, result) {
                if (err) {
                  console.log(err);
                  return res.status(400).send({
                    success: false,
                    msg: "users_history_log updates failed due to internal error",
                  });
                } else {
                  var update_time = new Date();
                  var create_time = results[0].create_time;
                  db.query(
                    userQuerie.updateUserDetails,
                    [firstname, middle_name, lastname, mobile_number, id],
                    function (err, result) {
                      if (err) {
                        return res.status(400).send({
                          success: false,
                          msg: "user data updates failed due to internal error",
                        });
                      } else {
                        return res.status(200).send({
                          success: true,
                          msg: "user data successfully updated!",
                        });
                      }
                    }
                  );
                }
              }
            );
          } catch (e) {
            return res.status(500).send({
              success: false,
              msg: e,
            });
          }
        }
      }
    );
  } catch (err) {
    return res.status(500).send({
      success: false,
      msg: `unable to update user data due to internal error :${err}`,
    });
  }
};

exports.bookMinerSlot = async (customer_db, blockchain_db, req, res) => {
  var username = req.body.username;
  var category = req.body.category;
  var localtime = req.body.localtime;

  try {
    if (!username) {
      return res.status(400).send({
        success: false,
        msg: "username required",
      });
    }
    if (!category) {
      return res.status(400).send({
        success: false,
        msg: "category required",
      });
    }

    if (!localtime) {
      return res.status(400).send({
        success: false,
        msg: "localtime required",
      });
    }

    await customer_db.query(
      userQuerie.getUserByUsername,
      username,
      async function (error, results) {
        if (error) {
          return res.status(400).send({
            success: false,
            msg: "error",
            error,
          });
        } else if (results.length > 0) {
          try {
            //call to stored procedure for miner booking slot
            blockchain_db.query(
              userQuerie.callToBookingStoredProcedure,
              [username, category, localtime],
              function (err, result) {
                //if(result.affectedRows))
                if (err) {
                  console.log(err);
                  return res.status(400).send({
                    success: false,
                    msg: "Slot Already Booked",
                    err: err,
                  });
                } else {
                  return res.status(200).send({
                    success: true,
                    msg: "Successfully Booked Slot",
                  });
                }
              }
            );
          } catch (e) {
            return res.status(500).send({
              success: false,
              msg: e,
            });
          }
        } else {
          return res.status(400).send({
            success: false,
            msg: "user with username:" + username + " not found",
            error,
          });
        }
      }
    );
  } catch (err) {
    return res.status(500).send({
      success: false,
      msg: `unable to update user data due to internal error :${err}`,
    });
  }
};

exports.bookMinerSlotV1 = async (customer_db, blockchain_db, req, res) => {
  const username = req.body.username;
  const category = req.body.category;
  const localtime = req.body.localtime;

  try {
    if (!username) {
      return res.status(400).send({
        success: false,
        msg: "username required",
      });
    }
    if (!category) {
      return res.status(400).send({
        success: false,
        msg: "category required",
      });
    }

    if (!localtime) {
      return res.status(400).send({
        success: false,
        msg: "localtime required",
      });
    }

    await customer_db.query(
      userQuerie.getUserByUsername,
      username,
      async function (error, results) {
        if (error) {
          return res.status(400).send({
            success: false,
            msg: "error",
            error,
          });
        } else if (results.length > 0) {
          try {
            let booking_id = null;
            //call to stored procedure for miner booking slot
            blockchain_db.query(
              userQuerie.callToBookingStoredProcedureV1,
              [username, category, localtime],
              function (err, result) {
                if (err) {
                  console.log("book miner slot v1 error", err);
                  return res.status(400).send({
                    success: false,
                    msg: "Error during booking. Try again",
                    err: err,
                  });
                }

                // If error is null it means some success is achieved
                console.log("book miner slot v1 result response", result);
                if (
                  !(
                    result &&
                    Array.isArray(result) &&
                    result.length > 1 &&
                    Array.isArray(result[1]) &&
                    result[1].length > 0 &&
                    result[1][0].booking_id >= 0
                  )
                ) {
                  return res.status(500).send({
                    success: false,
                    msg: "Unable to book slot. Try again",
                    result: result,
                  });
                }


                return res.status(200).send({
                  success: true,
                  msg: "Successfully Booked Slot",
                  isBookingDone: true,
                  booking_id: result[1][0].booking_id,
                });
              }
            );
          } catch (e) {
            return res.status(500).send({
              success: false,
              msg: e,
            });
          }
        } else {
          return res.status(400).send({
            success: false,
            msg: "user with username:" + username + " not found",
            error,
          });
        }
      }
    );
  } catch (err) {
    return res.status(500).send({
      success: false,
      msg: `unable to update user data due to internal error :${err}`,
    });
  }
};

exports.rollbackMinerSlot = async (customer_db, blockchain_db, req, res) => {
  const bookingId = req.body.bookingId;

  if (!bookingId) {
    return res.status(400).send({
      success: false,
      msg: "Booking row id required",
    });
  }

  try {
    await blockchain_db.query(
      userQuerie.rollbackMinerBookingStoredProcedure,
      [bookingId],
      function (err, result) {
        if (err) {
          console.log("rollbackMinerBookingStoredProcedure error", err);
          return res.status(400).send({
            success: false,
            err: err,
          });
        } else {
          console.log("rollbackMinerBookingStoredProcedure response", result);
          return res.status(200).send({
            success: true,
            msg: "Successfully Rolled back booking slot",
          });
        }
      }
    );
  } catch (e) {
    console.log("[rollbackMinerSlot]", e);
  }
};

exports.getMinerFeesStatus = async (db, req, res) => {
  const { user_name } = req.params;

  if (!user_name) {
    return res.status(400).send({
      success: false,
      msg: "Username in url is required",
    });
  }

  try {
    await db.query(userQuerie.getUserByUsername, [user_name], (err, user) => {
      if (err) {
        return res.status(400).send({
          success: false,
          err: err,
          msg: "Unable to fetch user details",
        });
      }

      if (!user || !Array.isArray(user) || !user.length > 0) {
        return res.status(200).send({
          success: false,
          err: err,
          msg: "Unable to fetch user  details",
        });
      }

      let {
        first_name = user_name,
        last_name = user_name,
        mobile_number = user_name,
        email = user_name,
        miner_fees_received,
        fees_received_date,
      } = user[0];

      if (!fees_received_date) {
        fees_received_date = "N/A";
      } else {
        fees_received_date = moment(fees_received_date).format("YYYY-MM-DD");
      }

      const response = {
        success: true,
        msg: "Successfully fetched user",
        user_name: user_name,
        first_name: first_name,
        last_name: last_name,
        mobile_number: mobile_number,
        email: email,
        miner_fees_status: getMinerFeesStatusString(miner_fees_received),
        fees_received_date,
      };

      return res.status(200).send(response);
    });
  } catch (e) {
    console.log("[getMinerFeesStatus]", e);
  }
};

exports.updateMinerFeesStatus = async (db, req, res) => {
  const { user_name, miner_fees_status, fees_received_date } = req.body;

  if (!user_name) {
    return res.status(400).send({
      success: false,
      msg: "Username required",
    });
  }

  if (!miner_fees_status && miner_fees_status !== 0) {
    return res.status(400).send({
      success: false,
      msg: "Miner fees status required",
    });
  }

  if (isNaN(miner_fees_status)) {
    return res.status(400).send({
      success: false,
      msg: "Miner fees status must be a number",
    });
  }

  if (miner_fees_status < 0 || miner_fees_status > 2) {
    return res.status(400).send({
      success: false,
      msg: "Miner fees status can be one of 0, 1 or 2 only",
    });
  }

  if (!fees_received_date) {
    return res.status(400).send({
      success: false,
      msg: "Fees received date required",
    });
  }

  if (!moment(fees_received_date, "YYYY-MM-DD", true).isValid()) {
    return res.status(400).send({
      success: false,
      msg: "Fees received date not valid. Please provide in format YYYY-MM-DD",
    });
  }

  const received_date = moment(fees_received_date).format("YYYY-MM-DD");

  try {
    // Update user's miner fees status
    await db.query(
      userQuerie.updateUserMinerFeesStatus,
      [miner_fees_status, received_date, user_name],
      (err, results) => {
        if (err) {
          return res.status(400).send({
            success: false,
            err: err,
            msg: "Unable to update user's miner fees status",
          });
        }
      }
    );

    // Fetch user with updated information
    await db.query(userQuerie.getUserByUsername, [user_name], (err, user) => {
      if (err) {
        // If we are here, means that fees status is updated if user exists, but somehow unable to get user
        // so return user response with user_name as placeholder everywhere
        // because fees status is updated which was ultimate goal.
        // We can check why user was not returned but actual task is done.
        return res.status(200).send({
          success: false,
          err: err,
          msg: "Invalid details",
        });
      }

      if (!user || !Array.isArray(user) || !user.length > 0) {
        return res.status(200).send({
          success: false,
          err: err,
          msg: "Invalid details",
        });
      }

      const {
        first_name = user_name,
        last_name = user_name,
        mobile_number = user_name,
        email = user_name,
        fees_received_date,
      } = user[0];

      const response = {
        success: true,
        msg: "Updated miner fees status successfully",
        user_name: user_name,
        first_name: first_name,
        last_name: last_name,
        mobile_number: mobile_number,
        email: email,
        miner_fees_status: getMinerFeesStatusString(miner_fees_status),
        fees_received_date: moment(fees_received_date).format("YYYY-MM-DD"),
      };

      return res.status(200).send(response);
    });
  } catch (e) {
    res.status(500).send({
      success: false,
      err: e,
      msg: "Something went wrong. Please try again",
    });
  }
};

exports.generateToken = async (db, req, res) => {
  var user_name = req.body.username;
  var password = req.body.password;

  if (!user_name) {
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

  db.query(
    `select * from users where user_name = "${user_name}"`,
    async function (error, result, fields) {
      if (error) {
        return res.status(400).send({
          success: false,
          msg: "There is something wrong",
          error: e,
        });
      }
      //data is get
      else {
        //userfound
        if (result[0]) {
          var hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
          if (result[0].password === hash) {
            const jwtToken = jwt.sign(
              {
                email: req.body.username,
                username: req.body.username,
                id: result[0].id,
                mobile_number: result[0].mobile_number,
              },
              config.JWT_SECRET_KEY,
              {
                expiresIn: config.SESSION_EXPIRES_IN,
              }
            );

            return res.status(200).send({
              success: true,
              access_token: jwtToken,
              expire: config.SESSION_EXPIRES_IN,
            });
          } else {
            return res.status(400).send({
              success: false,
              msg: "There is some internal db issue",
            });
          }
        } else {
          // return res.status(400).send({
          //   success: false,
          //   msg: "Invalid CredentialsAr",
          // });
          const jwtToken = jwt.sign(
            {
              // user_name: req.body.user_name,
            },
            config.JWT_SECRET_KEY,
            {
              expiresIn: config.SESSION_EXPIRES_IN,
            }
          );

          return res.status(200).send({
            success: true,
            access_token: jwtToken,
            expire: config.SESSION_EXPIRES_IN,
          });
        }
      }
    }
  );
};
exports.updateExchangeLedger = async (customer_db, req, res) => {
  let key = [];
  key = Object.keys(req.body);

  try {
    if (key[0] == "email") {

      if (
        (req.body.email === undefined || req.body.email === null,
          req.body.email === "")
      ) {
        return res.status(400).send({
          success: false,
          msg: "Please give the email key and value like (email:'abc@gmail.com')",
        });
      }
      const email = req.body.email;

      // if email found in user table

      customer_db.query(
        `select * from users where email = "${email}"`,
        async function (error, result, fields) {
          if (error) {
            return res.status(400).send({
              success: false,
              msg: "There is something wrong",
              error: e,
            });
          } else {

            // if email exist in user table
            if (result[0]) {

              // we find the user we get there username and check kyc status
              // For kyc status checking we need jwt token
              const jwtToken = jwt.sign(
                {
                  email: result[0].user_name,
                  id: result[0].id,
                  mobile_number: result[0].mobile_number,
                },
                config.JWT_SECRET_KEY,
                {
                  expiresIn: config.SESSION_EXPIRES_IN,
                }
              );
              // jwt creation end

              // call the kyc api
              try {
                console.log(
                  "there 5",
                  `${config.backend_url}/api/get-kyc-status`
                );
                const res = await axios.post(
                  `${config.backend_url}/api/get-kyc-status`,
                  {
                    user_name: result[0].user_name,
                  },
                  {
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: jwtToken,
                    },
                  }
                );

                if (res.data.success == true) {
                  if (res.data.data.kyc_status == 1) {
                    exchange_kyc_status = 1;
                    status = 1;
                  } else if (res.data.data.kyc_status == 0) {
                    exchange_kyc_status = 2;
                    status = 2;
                  }
                } else {
                  exchange_kyc_status = 2;
                  status = 2;
                }
              } catch (e) {
                console.log("error", e);

                return res.status(400).send({
                  success: false,
                  msg: "There is some problem in kyc get api",
                });
              }
              // end kyc checking

              // we get the kyc value now apply the query
              customer_db.query(
                `INSERT INTO exchange_registration_data 
                (user_name, email,mobile_number,email_match,mobile_number_match,exchange_kyc_status,email_source,mobile_number_source,ledgerx_api_response)
                 VALUES ("${result[0].user_name}","${email}",
                 "${result[0].mobile_number}",1,2,
                 ${exchange_kyc_status},1,0,'${JSON.stringify(req.body)}')`,
                function (error, result1, fields) {
                  // if  data store in exchange ledger
                  if (!error) {
                    return res.status(200).send({
                      success: true,
                      msg: "data stored successfully and customer exist",
                      status: status,
                    });
                  }
                  //error to store data in exchange ledger table
                  else {
                    return res.status(200).send({
                      success: true,
                      msg: "Fail to store data",
                      error: error,
                    });
                  }
                }
              );
            } // email exit if end
            else {
              try {
                customer_db.query(
                  `INSERT INTO exchange_registration_data 
                (user_name, email,mobile_number,email_match,mobile_number_match,email_source,mobile_number_source,
                  exchange_kyc_status,ledgerx_api_response)
                 
                  VALUES (null,"${email}",null
                  ,0,null,
                 1,null,
                 3,'${JSON.stringify(req.body)}')`,
                  function (error, result1, fields) {
                    // if  data store in exchange ledger
                    if (!error) {
                      return res.status(200).send({
                        success: true,
                        msg: "data stored successfully but customer does not exist",
                        status: 3,
                      });
                    }
                    //error to store data in exchange ledger table
                    else {
                      return res.status(200).send({
                        success: true,
                        msg: "Fail to store data",
                        error: error,
                      });
                    }
                  }
                );
              } catch (e) {
                return res.status(200).send({
                  success: true,
                  msg: "There is some internal problem",
                  error: error,
                });
              }
            }
          } // else end of success response
        }
      ); // end of query to check email exist
    } // end of key email
    else if (key[0] == "phone") {

      if (
        req.body.phone === undefined ||
        req.body.phone === null ||
        req.body.phone === ""
      ) {
        return res.status(400).send({
          success: false,
          msg: "Please give the phone number key and value like (phone:'abc')",
        });
      }

      const phone = req.body.phone;

      //   // check if phone exist in db or not
      customer_db.query(
        `select * from users where mobile_number = "${phone}"`,
        async function (error, result, fields) {
          if (error) {
            return res.status(400).send({
              success: false,
              msg: "There is something wrong",
              error: e,
            });
          } else {
            // if phone exist

            if (result[0]) {

              // we find the user we get there username and check kyc status
              // For kyc status checking we need jwt token
              const jwtToken = jwt.sign(
                {
                  email: result[0].user_name,
                  id: result[0].id,
                  mobile_number: result[0].mobile_number,
                },
                config.JWT_SECRET_KEY,
                {
                  expiresIn: config.SESSION_EXPIRES_IN,
                }
              ); //end jwt creation

              // call the kyc api
              try {
                const res = await axios.post(
                  `${config.backend_url}/api/get-kyc-status`,
                  {
                    user_name: result[0].user_name,
                  },
                  {
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: jwtToken,
                    },
                  }
                );

                if (res.data.success == true) {
                  if (res.data.data.kyc_status == 1) {
                    exchange_kyc_status = 1;
                    status = 1;
                  } else if (res.data.data.kyc_status == 0) {
                    exchange_kyc_status = 2;
                    status = 2;
                  }
                } else {
                  exchange_kyc_status = 2;
                  status = 2;
                }
              } catch (e) {
                return res.status(400).send({
                  success: false,
                  msg: "There is some problem in kyc get api",
                });
              }
              // end kyc checking
              // we get the kyc value now apply the query
              customer_db.query(
                `INSERT INTO exchange_registration_data 
  (user_name, email,mobile_number,email_match,mobile_number_match,exchange_kyc_status,email_source,mobile_number_source,ledgerx_api_response)
   VALUES ("${result[0].user_name}","${result[0].email}",
   "${phone}",2,1,
   ${exchange_kyc_status},0,1,'${JSON.stringify(req.body)}')`,
                function (error, result1, fields) {
                  // if  data store in exchange ledger
                  if (!error) {
                    return res.status(200).send({
                      success: true,
                      msg: "data stored successfully and customer exist",
                      status: status,
                    });
                  }
                  //error to store data in exchange ledger table
                  else {
                    return res.status(200).send({
                      success: true,
                      msg: "Fail to store data",
                      error: error,
                    });
                  }
                }
              );
            } // phone exist if end
            else {
              try {
                customer_db.query(
                  `INSERT INTO exchange_registration_data 
                (user_name, email,mobile_number,
                  email_match,mobile_number_match,
                  email_source,mobile_number_source,
                  exchange_kyc_status,ledgerx_api_response)
                 
                  VALUES (null,null,"${phone}"
                  ,null,0,
                 null,1,
                 3,'${JSON.stringify(req.body)}')`,
                  function (error, result1, fields) {
                    // if  data store in exchange ledger
                    if (!error) {
                      return res.status(200).send({
                        success: true,
                        msg: "data stored successfully but customer does not exist",
                        status: 3,
                      });
                    }
                    //error to store data in exchange ledger table
                    else {
                      return res.status(200).send({
                        success: true,
                        msg: "Fail to store data",
                        error: error,
                      });
                    }
                  }
                );
              } catch (e) {
                return res.status(200).send({
                  success: true,
                  msg: "There is some internal problem in",
                  error: error,
                });
              }
            }
          } // else end of success response
        }
      ); // end of query to check email exist
    } // phone exit if end
    else {
      return res.status(401).send({
        success: false,
        msg: "Please give either email or phone number ",
      });
    }
  } catch (e) {
    return res.status(400).send({
      success: false,
      msg: "There is something wrong",
      error: e,
    });
  }
};

async function getUserByEmail(email, db) {
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from users where email = '${email}'`,
      function (error, result, fields) {
        if (error) {
          reject(error);
          return;
        }
        resolve(result[0]);
      }
    );
  });
}

exports.checkToggleStatus = async (kyc_db, db, req, res) => {

  //lasi

  let toggleColumn = req.query.toggle_column;
  let country = req.query.country;
  let username = req.query.username;
  let exist = false
  let existToggleColumn = [];
  let columnExist
  try {
    columnExist = await getToggleColumn(kyc_db)

  }
  catch (e) {
    return res.status(400).send({
      success: false,
      message: `Face some issue`,
    });

  }

  for (var i = 0; i < columnExist.length; i++) {

    if (toggleColumn === columnExist[i].COLUMN_NAME) {
      exist = true
    }
    else if (toggleColumn === "toggle_all") {
      exist = true
    }
    else {
      existToggleColumn.push(columnExist[i].COLUMN_NAME)
    }

  }
  if (exist) {
    // if user want only platform toggle
    if (toggleColumn && !country && !username) {
      if (toggleColumn === "toggle_all") {
        //console.log("i am in this")
        try {
          let allToggleArray = [];
          let toggleAllValue
          let result = await getPlatformNameToggle(kyc_db, toggleColumn);


          for (const key in result[0]) {
            let calculatedToggle = result[0][key]

            if (calculatedToggle !== 0 && calculatedToggle !== 1) {
              calculatedToggle = 1
            }

            toggleAllValue = {

              "platform_toggle": result[0][key],
              "country_toggle": null,
              "user_toggle": null,
              "calculated_toggle": calculatedToggle
            }
            allToggleArray.push({ [`${key}`]: toggleAllValue })

          }

          return res.status(200).send({
            success: true,
            toggle_type: toggleColumn,
            country: null,
            user: null,
            allToggleValue: allToggleArray,
            timestamp: Date.now(),
          });
        } catch (e) {
          return res.status(400).send({
            success: false,
            message: `Fail to get due to some internal server reason ${e}`,
          });
        }
      }
      // if there is not toggle_all
      else {
        try {
          let calculatedToggle
          let result = await getPlatformNameToggle(kyc_db, toggleColumn);
          calculatedToggle = result[0][`${toggleColumn}`]
          if (calculatedToggle !== 0 && calculatedToggle !== 1) {
            calculatedToggle = 1
          }

          return res.status(200).send({

            "success": true,
            "toggle_type": toggleColumn,
            "country": null,
            "user": null,
            [`${toggleColumn}`]: {
              "platform_toggle": result[0][`${toggleColumn}`],
              "country_toggle": null,
              "user_toggle": null,
              "calculated_toggle": calculatedToggle
            },
            timestamp: Date.now(),


          });
        } catch (e) {
          return res.status(400).send({
            success: false,
            message: `Fail to get due to some internal server reason ${e}`,
          });
        }
      }
    } // end check only toggle column
    // if country and platform toggle exist
    if (toggleColumn && country && !username) {
      let countryData;
      let calculatedToggle;
      let platformData;
      let allToggleArray = [];
      let toggleAllValue
      try {
        try {
          let countries = await getCountryExist(db, country);

          if (countries.length === 0) {
            return res.status(400).send({
              success: true,
              msg: "This country not exist",
            });
          }
        } catch (e) {
          return res.status(400).send({
            success: false,
            msg: "Error in checking country",
          });
        }

        if (toggleColumn === "toggle_all") {
          platformData = await getPlatformNameToggle(kyc_db, toggleColumn);
          countryData = await getCountryNameToggle(db, toggleColumn, country);


          for (const key in platformData[0]) {

            if (
              platformData[0][`${key}`] === 1 &&
              countryData[0][`${key}`] === 1
            ) {

              calculatedToggle = 1;
            } else {
              calculatedToggle = 0;
            }
            if (
              platformData[0][`${key}`] === 2 ||
              countryData[0][`${key}`] === 2
            ) {

              calculatedToggle = 1;
            }


            toggleAllValue = {
              "platform_toggle": platformData[0][key],
              "country_toggle": countryData[0][`${key}`],
              "user_toggle": null,
              "calculated_toggle": calculatedToggle
            }
            allToggleArray.push({ [`${key}`]: toggleAllValue })

          }
          return res.status(200).send({

            "success": true,
            "toggle_type": toggleColumn,
            "country": country,
            "user": null,
            allToggleValue: allToggleArray,
            "timestamp": 1634560422762,
            timestamp: Date.now(),
          });



        } else {

          platformData = await getPlatformNameToggle(kyc_db, toggleColumn);
          countryData = await getCountryNameToggle(db, toggleColumn, country);

          if (
            platformData[0][`${toggleColumn}`] === 1 &&
            countryData[0][`${toggleColumn}`] === 1
          ) {
            calculatedToggle = 1;
          } else {
            calculatedToggle = 0;
          }
          if (
            platformData[0][`${toggleColumn}`] === 2 ||
            countryData[0][`${toggleColumn}`] === 2
          ) {

            calculatedToggle = 1;
          }

          return res.status(200).send({

            "success": true,
            "toggle_type": toggleColumn,
            "country": country,
            "user": null,
            [`${toggleColumn}`]: {
              "platform_toggle": platformData[0][`${toggleColumn}`],
              "country_toggle": countryData[0][`${toggleColumn}`],
              "user_toggle": null,
              "calculated_toggle": calculatedToggle
            },
            "timestamp": 1634560422762,
            timestamp: Date.now(),
          });

        }

      } catch (e) {

        return res.status(400).send({
          success: false,
          msg:
            "Fail to get data.please check your country or otpToggle value are correct",
        });
      }
    } // end country and platform toggle

    if (toggleColumn && !country && username) {

      let calculatedToggle;
      let platformData;
      let allToggleArray = [];
      let toggleAllValue
      try {
        try {
          let usernames = await getUserByUsername(db, username);


          if (usernames.length === 0) {
            return res.status(400).send({
              success: true,
              msg: "This username not exist",
            });
          }
        } catch (e) {
          return res.status(400).send({
            success: false,
            msg: "Error in username checking",
          });
        }

        if (toggleColumn === "toggle_all") {
          platformData = await getPlatformNameToggle(kyc_db, toggleColumn);
          userData = await getUsernameNameToggle(db, toggleColumn, username);


          for (const key in platformData[0]) {

            if (
              platformData[0][`${key}`] === 1 &&
              userData[0][`${key}`] === 1
            ) {

              calculatedToggle = 1;
            } else {
              calculatedToggle = 0;
            }
            if (
              platformData[0][`${key}`] === 2 ||
              userData[0][`${key}`] === 2
            ) {

              calculatedToggle = 1;
            }

            toggleAllValue = {
              "platform_toggle": platformData[0][key],
              "country_toggle": null,
              "user_toggle": userData[0][`${key}`],
              "calculated_toggle": calculatedToggle
            }
            allToggleArray.push({ [`${key}`]: toggleAllValue })


          }
          return res.status(200).send({

            "success": true,
            "toggle_type": toggleColumn,
            "country": null,
            "user": username,
            allToggleValue: allToggleArray,

            timestamp: Date.now(),
          });




        } else {
          platformData = await getPlatformNameToggle(kyc_db, toggleColumn);
          userData = await getUsernameNameToggle(db, toggleColumn, username);

          if (
            platformData[0][`${toggleColumn}`] === 1 &&
            userData[0][`${toggleColumn}`] === 1
          ) {
            calculatedToggle = 1;
          } else {
            calculatedToggle = 0;
          }

          if (
            platformData[0][`${toggleColumn}`] === 2 ||
            userData[0][`${toggleColumn}`] === 2
          ) {
            calculatedToggle = 1;
          }

          return res.status(200).send({

            "success": true,
            "toggle_type": toggleColumn,
            "country": null,
            "user": username,
            [`${toggleColumn}`]: {
              "platform_toggle": platformData[0][`${toggleColumn}`],
              "country_toggle": null,
              "user_toggle": userData[0][`${toggleColumn}`],
              "calculated_toggle": calculatedToggle
            },

            timestamp: Date.now(),
          });
        }

      } catch (e) {
        return res.status(400).send({
          success: false,
          msg:
            "Fail to get data.please check your country or otpToggle value are correct",
        });
      }
    }

    if (toggleColumn && country && username) {
      let countryData;
      let calculatedToggle;
      let userData;
      let platformData;
      let allToggleArray = [];
      let toggleAllValue
      try {
        try {
          let usernames = await getUserByUsername(db, username);


          if (usernames.length === 0) {
            return res.status(400).send({
              success: true,
              msg: "This username not exist",
            });
          }
        } catch (e) {
          return res.status(400).send({
            success: false,
            msg: "Error in username checking",
          });
        }

        try {
          let countries = await getCountryExist(db, country);

          if (countries.length === 0) {
            return res.status(400).send({
              success: true,
              msg: "This country not exist",
            });
          }
        } catch (e) {
          return res.status(400).send({
            success: false,
            msg: "Error in checking country",
          });
        }

        try {
          if (toggleColumn === "toggle_all") {
            countryData = await getCountryNameToggle(db, toggleColumn, country);
            platformData = await getPlatformNameToggle(kyc_db, toggleColumn);
            userData = await getUsernameNameToggle(db, toggleColumn, username);


            for (const key in platformData[0]) {

              if (
                platformData[0][`${key}`] === 1 &&
                userData[0][`${key}`] === 1 &&
                countryData[0][`${key}`] === 1
              ) {

                calculatedToggle = 1;
              } else {
                calculatedToggle = 0;
              }

              if (
                platformData[0][`${key}`] === 2 ||
                userData[0][`${key}`] === 2 ||
                countryData[0][`${key}`] === 2
              ) {

                calculatedToggle = 1;
              }


              toggleAllValue = {
                "platform_toggle": platformData[0][key],
                "country_toggle": countryData[0][`${key}`],
                "user_toggle": userData[0][`${key}`],
                "calculated_toggle": calculatedToggle
              }
              allToggleArray.push({ [`${key}`]: toggleAllValue })


            }




            for (const key in platformData[0]) {

              if (`${key}` === "toggle_kyc") {
                let calculatedToggle;
                if (
                  platformData[0][`${key}`] === 1 &&
                  userData[0][`${key}`] === 1 &&
                  countryData[0][`${key}`] === 1
                ) {

                  calculatedToggle = 1;
                } else {
                  calculatedToggle = 0;
                }

                if (
                  platformData[0][`${key}`] === 2 ||
                  userData[0][`${key}`] === 2 ||
                  countryData[0][`${key}`] === 2
                ) {

                  calculatedToggle = 1;
                }


                toggle_kyc = {
                  "platform_toggle": platformData[0][`${key}`],
                  "country_toggle": countryData[0][`${key}`],
                  "user_toggle": userData[0][`${key}`],
                  "calculated_toggle": calculatedToggle
                }
              }


            }
            return res.status(200).send({

              "success": true,
              "toggle_type": toggleColumn,
              "country": country,
              "user": username,
              allToggleValue: allToggleArray,
              timestamp: Date.now(),
            });

          } else {
            countryData = await getCountryNameToggle(db, toggleColumn, country);
            platformData = await getPlatformNameToggle(kyc_db, toggleColumn);
            userData = await getUsernameNameToggle(db, toggleColumn, username);


            if (
              platformData[0][`${toggleColumn}`] === 1 &&
              countryData[0][`${toggleColumn}`] === 1 &&
              userData[0][`${toggleColumn}`] === 1
            ) {
              calculatedToggle = 1;
            } else {
              calculatedToggle = 0;
            }
            if (
              platformData[0][`${toggleColumn}`] === 2 ||
              countryData[0][`${toggleColumn}`] === 2 ||
              userData[0][`${toggleColumn}`] === 2
            ) {
              calculatedToggle = 1;
            }


            return res.status(200).send({
              success: true,
              toggle_type: toggleColumn,
              country: country,
              user: username,

              [`${toggleColumn}`]: {
                "platform_toggle": platformData[0][`${toggleColumn}`],
                "country_toggle": countryData[0][`${toggleColumn}`],
                "user_toggle": userData[0][`${toggleColumn}`],
                "calculated_toggle": calculatedToggle
              },
              calculated_toggle: calculatedToggle,
              timestamp: Date.now(),
            });
          }
        } catch (e) {
          return res.status(400).send({
            success: false,
            msg: "Error in checking country",
          });
        }
      } catch (e) {
        return res.status(400).send({
          success: false,
          msg:
            "Fail to get data.please check your country or otpToggle or user value ",
        });
      }
    }

  }
  else {
    return res.status(400).send({
      success: false,
      msg: `Please provide a valid toggle column,Currently we are supporting these toggle values ${existToggleColumn}`,
    });

  }

};

exports.updateUserFromAdminPanel = async (db, req, res) => {
  const {
    user_name,
    first_name,
    middle_name,
    last_name,
    mobile_number,
    user_country,
    gender,
    account_status,
    is_verified,
    email,
  } = req.body;

  if (!user_name) {
    return res.status(200).send({
      success: false,
      msg: "user_name is required",
    });
  }

  if (!first_name) {
    return res.status(200).send({
      success: false,
      msg: "First Name is required",
    });
  }

  if (!last_name) {
    return res.status(200).send({
      success: false,
      msg: "Last Name is required",
    });
  }

  if (!mobile_number) {
    return res.status(200).send({
      success: false,
      msg: "Mobile Number is required",
    });
  }

  if (!user_country) {
    return res.status(200).send({
      success: false,
      msg: "Country is required",
    });
  }

  if (!gender) {
    return res.status(200).send({
      success: false,
      msg: "Gender is required",
    });
  }

  if (!account_status) {
    return res.status(200).send({
      success: false,
      msg: "Account Status is required",
    });
  }

  if (!email) {
    return res.status(200).send({
      success: false,
      msg: "Email is required",
    });
  }

  const valuesToUpdate = {
    first_name: first_name,
    middle_name: middle_name,
    last_name: last_name,
    mobile_number: mobile_number,
    country_name: user_country,
    gender: gender,
    account_status: account_status,
    isVerified: is_verified || 0,
    email: email,
    update_time: moment().toISOString(),
  };

  db.query(
    userQuerie.updateUserInfoFromAdminPanel,
    [valuesToUpdate, user_name],
    (err, result) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: "Unable to update user info",
          error: err,
        });
      }

      res.status(200).send({
        success: true,
        msg: "Updated user info successfully",
      });
    }
  );
};

exports.searchUsersWithWildcards = async (blockchainDb_backoffice_user, req, res) => {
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
    platformMinerCategory,
    kycStatus,
  } = req.body;

  const valuesToFilterRowsOn = [];
  if (username) {
    valuesToFilterRowsOn.push(`u.user_name like "${username}"`);
  }
  if (firstName) {
    valuesToFilterRowsOn.push(`u.first_name like "${firstName}"`);
  }
  if (middleName) {
    valuesToFilterRowsOn.push(`u.middle_name like "${middleName}"`);
  }
  if (lastName) {
    valuesToFilterRowsOn.push(`u.last_name like "${lastName}"`);
  }
  if (country) {
    valuesToFilterRowsOn.push(`u.country_name like "${country}"`);
  }
  if (gender) {
    valuesToFilterRowsOn.push(`u.gender like "${gender}"`);
  }
  if (mobileNumber) {
    valuesToFilterRowsOn.push(`u.mobile_number like "${mobileNumber}"`);
  }
  if (email) {
    valuesToFilterRowsOn.push(`u.email like "${email}"`);
  }
  if (accountStatus) {
    valuesToFilterRowsOn.push(`u.account_status like "${accountStatus}"`);
  }
  if (isVerified) {
    valuesToFilterRowsOn.push(`u.isVerified like "${isVerified}"`);
  }
  if (minerFeesReceived) {
    valuesToFilterRowsOn.push(
      `u.miner_fees_received like "${minerFeesReceived}"`
    );
  }
  if (platformMinerCategory) {
    valuesToFilterRowsOn.push(
      `pm.category like "${platformMinerCategory}"`
    );
  }

  if (!isNaN(parseInt(kycStatus)) && parseInt(kycStatus) >= 0) {
    valuesToFilterRowsOn.push(`kvp.kyc_status like "${kycStatus}"`);
  }

  const whereClause = valuesToFilterRowsOn.join(' AND ');

  if (!whereClause) {
    return res.status(200).send({
      success: false,
      msg: 'No search field is provided',
    });
  }

  blockchainDb_backoffice_user.query(
    userQuerie.getUsersUsingWildcard(whereClause),
    (err, results) => {
      if (err) {
        return res.status(400).send({
          success: false,
          msg: 'Unable to find users',
          error: err
        });
      }

      results = results.map(user => {
        return {
          ...user,
          miner_fees_received: getMinerFeesStatusString(user.miner_fees_received),
        }
      })

      return res.status(200).send({
        success: true,
        msg: 'Fetched users successfully',
        users: results,
      });
    }
  );
};

exports.getMultipleUsersByEmail = async (db, req, res) => {
  const { emails } = req.body;

  if (!emails) {
    return res.status(200).send({
      success: false,
      msg: 'List of emails is required',
    });
  }

  if (!Array.isArray(emails) || !emails.length) {
    return res.status(200).send({
      success: false,
      msg: 'List of emails cannot be empty'
    });
  }

  db.query(
      userQuerie.getUsersByEmail,
      [emails],
      (err, results) => {
        if (err) {
          return res.status(200).send({
            success: false,
            msg: 'Unable to retrieve users by email',
            error: err,
          });
        }

        /*
           First process user data in following format so that it is quicker and easier
           to check on front end if any username is missing or not against its email or not.
           [
             email1: username2,
             email2: username2
           ]
         */
        const emailsToUsernameMapping = {};
        const usernameToEmailMapping = {};
        results.forEach(user => {
          emailsToUsernameMapping[user.email] = user.user_name;
          usernameToEmailMapping[user.user_name] = user.email;
        });

        res.status(200).send({
          success: true,
          msg: 'Fetched users by email successfully',
          users: emailsToUsernameMapping,
          usernameToEmailMapping: usernameToEmailMapping,
        })
      }
  );
}

async function getCountryNameToggle(db, toggleValue, countryName) {

  if (toggleValue === "toggle_all") {
    return new Promise(function (resolve, reject) {
      db.query(
        `select * from country  where country_name = "${countryName}"`,
        function (error, result, fields) {
          if (error) {

            reject(error);
            return;
          }
          resolve(result);
        }
      );
    });
  } else {
    return new Promise(function (resolve, reject) {
      db.query(
        `select ${toggleValue} from country where country_name = "${countryName}"`,
        function (error, result, fields) {
          if (error) {
            console.log("error", error);
            reject(error);
            return;
          }
          resolve(result);
        }
      );
    });
  }
}

async function getPlatformNameToggle(kyc_db, toggleValue) {
  if (toggleValue === "toggle_all") {
    return new Promise(function (resolve, reject) {
      kyc_db.query(
        `select * from workflow_toggle`,
        function (error, result, fields) {
          if (error) {
            reject(error);
            return;
          }
          resolve(result);
        }
      );
    });
  } else {
    return new Promise(function (resolve, reject) {
      kyc_db.query(
        `select ${toggleValue} from workflow_toggle`,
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
}

async function getUsernameNameToggle(db, toggleValue, userName) {
  if (toggleValue === "toggle_all") {
    return new Promise(function (resolve, reject) {
      db.query(
        `select * from users where user_name = "${userName}"`,
        function (error, result, fields) {
          if (error) {
            console.log("error", error);
            reject(error);
            return;
          }
          resolve(result);
        }
      );
    });
  } else {
    return new Promise(function (resolve, reject) {
      db.query(
        `select ${toggleValue} from users where user_name = "${userName}"`,
        function (error, result, fields) {
          if (error) {
            console.log("error", error);
            reject(error);
            return;
          }
          resolve(result);
        }
      );
    });
  }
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

async function getCountryExist(db, country) {
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from country where country_name = "${country}"`,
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


//get the toggle_column

async function getToggleColumn(db) {


  // lasi
  return new Promise(function (resolve, reject) {
    db.query(
      `SELECT COLUMN_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = '${config.kycDatabase}' AND lower(TABLE_NAME) = 'workflow_toggle'`,
      function (error, result, fields) {
        console.log("result is", result)
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}



