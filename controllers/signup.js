const bcrypt = require("bcryptjs");
const config = require("../config");
const emailUtility = require("../utils/emailUtility");
const utils = require("../utils/randomTokenUtility");
const authQueries = require("../services/authQueries");
const walletQueries = require("../services/walletQueries");
const CryptoJS = require("crypto-js");
const emailValidator = require("email-validator");
const { user } = require("./login");
const jwt = require("jsonwebtoken");
import axios from "axios";
import randomInt from "random-int";
var moment = require("moment");
let referralCodeGenerator = require('referral-code-generator')

var fs = require("fs");
var path = require("path");

var crypto = require("crypto");

var s3 = require("s3");

var client1 = s3.createClient({
  maxAsyncS3: 20, // this is the default
  s3RetryCount: 3, // this is the default
  s3RetryDelay: 1000, // this is the default
  multipartUploadThreshold: 20971520, // this is the default (20 MB)
  multipartUploadSize: 15728640, // this is the default (15 MB)
  s3Options: {
    accessKeyId: config.s3.accessKeyId,
    secretAccessKey: config.s3.secretAccessKey,
    endpoint: process.env.S3_ENDPOINT,
    s3ForcePathStyle: true,
  },
});

const sendMessage = require("../services/messageService");

const client = require("twilio")(
  config.message.twillioAccountSid,
  config.message.twillioAuthToken
);

exports.readImage = async (req, res) => {
  console.log("now i am reached theree", req.query.path);
  let filePath = req.query.path;
  console.log("filePath", filePath);

  if (!filePath) {
    return res.status(400).send({
      success: false,
      msg: "File path (filePath) is required",
    });
  }

  filePath = decodeURIComponent(filePath);

  try {
    const localFile = `./download/${filePath}`;

    const params = {
      localFile: localFile,
      s3Params: {
        Bucket: config.s3.bucketName,
        Key: filePath,
      },
    };

    const downloader = client1.downloadFile(params);

    downloader.on("error", (err) => {
      console.log("err", err);
      console.log(`err downloading ${filePath}`);
      return res.status(200).send({
        success: false,
        fileNotFound: true,
        msg: "File not found",
      });
    });

    downloader.on("end", () => {
      console.log(`Done downloading ${filePath}`);
      const decipher = crypto.createDecipher(
        "aes-256-cbc",
        "d87um10d0z15dewwvx8g5tkedqfd6f65bl49gil2s6w9c3pbtqdtvol1zm0xnlv8"
      );
      if (localFile) {
        const input = fs.createReadStream(localFile);
        input.pipe(decipher).pipe(res);

        input.on("close", () => {
          console.log("Inside fo close event");
          if (localFile) {
            fs.unlink(localFile, () => {
              console.log(`Deleted ${localFile}`);
            });
          }
        });
      }
    });
  } catch (e) {
    return res.status(500).send({
      success: false,
      msg: "Unable to download file. Please check server logs",
    });
  }
};

exports.sendMinerRegistrationEmail = async (db, req, res) => {
  try {


    const response = await getUserByUsername(db, req.body.username);
    console.log("dbResponse", req.body)
    // insert data in db
    //let dbResponse = await insertMessage(db, req.body.emailPurpose, req.body.emailText)

    // if (dbResponse.affectedRows === 1) {
    let emailLink;
    let walletBalance = req.body.walletBalance

    const myEmail = await getPlatformEmail(db)

    let receipent, subject
    for (var i = 0; i < myEmail.length; i++) {

      receipent = myEmail[i].email
      subject = myEmail[i].email_subject

      if (walletBalance >= 3000) {
        const jwtToken = jwt.sign(
          {
            email: response[0].email,
            user_name: req.body.username,
            walletAddress: req.body.walletAddress,
            balance: req.body.walletBalance,
            mobile_number: response[0].mobile_number,
            receipenEmail: receipent
          },
          config.JWT_SECRET_KEY
        );

        emailLink = `<a href=${config.backend_url}/api/update_registration/${jwtToken}>Click the  link to reigster the wallet</a>`
      }
      else {

        emailLink = ""
      }

      emailUtility.transporter.sendMail(
        emailUtility.mailOptions(
          receipent,
          subject,
          config.otp.template.emailForMinerRegistration(
            response[0].first_name,
            response[0].last_name,
            response[0].mobile_number,
            response[0].email,
            req.body.username,
            req.body.walletName,
            req.body.walletAddress,
            req.body.walletBalance,
            req.body.emailPurpose,
            emailLink
          )
        ),




        async (error, info) => {
          if (error) {
            console.log("error is", error)
            return res.status(400).send({
              success: false,
              msg: "Fail to send email.Please try again later",
            });
          } else {
            // return res.status(200).send({
            //   success: true,
            //   msg: "Email is send we will response you sooner",
            // });
          }
        }
      );

    }
    return res.status(200).send({
      success: true,
      msg: "Email is send we will response you sooner",
    });

    //}
  }

  catch (e) {
    console.log("error", e)
    return res.status(400).send({
      success: false,
      msg: "Fail to send email.Please try again later",
    });
  }
};

// Register new user
exports.register = async (db, kyc_db, req, res) => {
  let message,
    countryCode,
    userCountry,
    toggleValue,
    otpNumber,
    IsUserVerified,
    toggle_kyc; //shamsa
  var utcMoment, utcDate;
  let user_referal;

  try {
    console.log("config.message.twillioAccountSid,", config.message)
    const user_name = req.body.userName;
    const email = req.body.email;
    const first_name = req.body.fname;
    const last_name = req.body.lname;
    let mobile_number = req.body.mobileNumber;
    const password = req.body.password;
    const gender = req.body.gender;
    const middle_name = req.body.middleName || "";
    const age = req.body.dateOfBirth
    const referral = req.body.referral



    //._@hyphen
    if (!password) {
      return res.status(400).send({
        success: false,
        msg: "Password required",
      });
    }

    if (!mobile_number) {
      return res.status(400).send({
        success: false,
        msg: "Mobile number required",
      });
    }


    if (!first_name) {
      return res.status(400).send({
        success: false,
        msg: "First name required",
      });
    }
    if (!last_name) {
      return res.status(400).send({
        success: false,
        msg: "Last name required",
      });
    }
    if (!email) {
      return res.status(400).send({
        success: false,
        msg: "Email required",
      });
    }
    if (!emailValidator.validate(email)) {
      return res.status(400).send({
        success: false,
        msg: "Email not valid",
      });
    }
    if (!gender) {
      return res.status(400).send({
        success: false,
        msg: "Gender required",
      });
    }
    if (!user_name) {
      return res.status(400).send({
        success: false,
        msg: "User name required",
      });
    }

    if (password !== req.body.password2) {
      return res.status(400).send({
        success: false,
        msg: "Password not match",
      });
    }

    if (password.length < 6) {
      return res.status(400).send({
        success: false,
        msg: "Password length should be 6 characters or more",
      });
    }
    // check phone number is valid or not if valid then update mobile_number
    console.log("mobile_number before", mobile_number);
    try {
      message = await client.lookups.v1
        .phoneNumbers(mobile_number)
        .fetch({ countryCode: "US" });
    } catch (e) {
      return res.status(400).send({
        success: false,
        msg: "Phone number is invaliddddd",
      });
    }

    mobile_number = message.phoneNumber;
    console.log("mobile_number after", mobile_number)

    countryCode = message.countryCode;
    //return
    // check username already exist or not
    try {
      let username = await getUserByUsername(db, user_name);
      console.log("username username", username);

      if (username.length !== 0) {
        return res.status(400).send({
          success: true,
          msg: "This username already taken",
        });
      }
    } catch (e) {
      return res.status(400).send({
        success: false,
        msg: "Error in username checking",
      });
    }

    // check phone already exist or not
    try {
      let mobileNumber = await getUserByPhone(db, mobile_number);
      console.log("mobileNumber", mobileNumber.length);

      if (mobileNumber.length !== 0) {
        return res.status(400).send({
          success: true,
          msg: "Mobile number already exist",
        });
      }
    } catch (e) {
      console.log("err", e);
      return res.status(400).send({
        success: false,
        msg: "Error in mobile number checking",
      });
    }

    // check email already exist or not
    try {
      let user_email = await getUserByEmail(db, email);

      if (user_email.length !== 0) {
        return res.status(400).send({
          success: true,
          msg: "This email already exist",
        });
      }
    } catch (e) {
      console.log("error", e);
      return res.status(400).send({
        success: false,
        msg: "Error in email checking",
      });
    }

    // check referal exist
    if (referral) {
      try {
        user_referal = await getReferralCode(db, referral);


        if (user_referal.length === 0) {
          return res.status(400).send({
            success: true,
            msg: "This referral code doesn't exist",
          });
        }
      } catch (e) {
        console.log("error", e);
        return res.status(400).send({
          success: false,
          msg: "Error in referral code checking",
        });
      }
    }

    // get country from the country code
    try {
      let country = await getUserCountryByIsoCode(db, countryCode);

      if (country.length !== 0) {
        userCountry = country[0].country_name;
      } else {
        userCountry = "Unknown";
      }
    } catch (e) {
      console.log("error", e);
      return res.status(400).send({
        success: false,
        msg: "Fail to get user country",
      });
    }

    // first we check platform toggle

    try {
      let toggle = await getOtpToggle(kyc_db, db, userCountry);
      toggleValue = toggle;

    } catch (e) {
      return res.status(400).send({
        success: false,
        msg: "There is something wrong in getting toggle status",
      });
    }



    const hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
    delete req.body.password2;

    utcMoment = moment.utc();
    utcDate = new Date(utcMoment.format());

    otpNumber = randomInt(100000, 999999);
    if (toggleValue == 1) {
      IsUserVerified = false;
    } else {


      IsUserVerified = true;
      otpNumber = 0;
    }

    //Now we will save the user

    const users = {
      user_name: user_name,
      first_name: first_name,
      last_name: last_name,
      email: email,
      gender: gender,
      middle_name: middle_name,
      mobile_number: mobile_number,
      password: hash,
      isVerified: IsUserVerified,
      token: otpNumber,
      forgot: false,
      account_status: "Incomplete",
      create_time: utcDate,
      otp_create_time: utcDate,
      country_name: userCountry,
      date_of_birth: age
    };
    let inserted = await db.query(authQueries.insertUserData, users);
    // console.log("inserted ", inserted)
    // also update the referal if user referal exisr




    if (inserted) {
      if (referral) {
        let username = await getUserByUsername(db, user_name);
        //store user in db
        try {
          await storeReferralTransaction(db, username[0].user_name, user_referal[0].id)
        }
        catch (e) {
        }

      }

      //         //we will call phone Service
      try {
        if (toggleValue == 1) {
          let emailFail = false, phoneFail = false
          try {
            try {
              console.log("phone pass")
              await sendMessage(
                mobile_number,
                `Your otp verification number for nucoin is : ${otpNumber}.Please put this number to given box to complete the process.Thanks!`
              );

            }
            catch (e) {
              console.log("phone fail")
              phoneFail = true

            }

            // send email as well
            try {
              await emailUtility.transporter.sendMail(
                emailUtility.mailOptions(
                  email,
                  config.otp.signupSubject,
                  config.otp.template.emailSignupOtp(otpNumber)
                )
              );


            }
            catch (e) {
              console.log("email fail")
              emailFail = true
            }
            if (emailFail === true && phoneFail === true) {
              console.log("both fail")
              authQueries.deleteUser(email);
              return res.status(400).send({
                success: false,
                msg: "Fail to send otp verification message",
              });

            }
            else {
              console.log("pass")
              return res.status(200).send({
                success: true,
                msg: "Registered Successfully.We have sent you OTP code to verify phone.Please check your phone number",
                toggle: 1,
                phone: mobile_number,
              });
            }



          } catch (e) {
            authQueries.deleteUser(email);

            return res.status(400).send({
              success: false,
              msg: "Fail to send otp verification message",
            });
          }
        } else {
          console.log("in toggle otp off");
          return res.status(200).send({
            success: true,
            msg: "Registered Successfully.We have sent you OTP code to verify phone.Please check your phone number",
            toggle: 0,
          });
        }
      } catch (e) {
        //delete the user incase message send fail
        try {
          authQueries.deleteUser(email);
        } catch (e) { }

        return res.status(400).send({
          success: false,
          msg: e.message,
        });
      }
    } else {
      return res.status(400).send({
        success: false,
        msg: "User not registered due to internal error",
      });
    }
  } catch (err) {
    console.log("error ", err);
    return res.status(500).send({
      success: false,
      msg: "User not registered due to internal error",
    });
  }
};

// Store Customer address
exports.storeCustomerAddress = async (db, req, res) => {
  //required fields
  var user_name = req.body.user_name;
  var address_line1 = req.body.address_line1;
  var city_town_suburb = req.body.city_town_suburb;
  var state_province = req.body.state_province;
  var country = req.body.country;
  var region = req.body.region;
  var address_type = req.body.address_type;
  //optional fields
  var address_line2 = "";
  var post_code = "";

  try {
    if (!user_name) {
      return res.status(400).send({
        success: false,
        msg: "user_name required",
      });
    }

    if (!address_line1) {
      return res.status(400).send({
        success: false,
        msg: "address_line1 required",
      });
    }

    if (
      req.body.address_line2 !== undefined ||
      req.body.address_line2 !== null ||
      req.body.address_line2 !== ""
    )
      address_line2 = req.body.address_line2;
    else address_line2 = "NULL";

    if (!city_town_suburb) {
      return res.status(400).send({
        success: false,
        msg: "city_town_suburb required",
      });
    }
    if (!state_province) {
      return res.status(400).send({
        success: false,
        msg: "state_province required",
      });
    }
    if (
      req.body.post_code !== undefined ||
      req.body.post_code !== null ||
      req.body.post_code !== ""
    )
      post_code = req.body.post_code;
    else post_code = "NULL";

    if (!country) {
      return res.status(400).send({
        success: false,
        msg: "country required",
      });
    }

    // if (!region) {
    //   return res.status(400).send({
    //     success: false,
    //     msg: "region required",
    //   });
    // }

    if (!address_type) {
      return res.status(400).send({
        success: false,
        msg: "address_type required",
      });
    }

    await db.query(
      authQueries.getCustomerAddress,
      user_name,
      async function (error, results) {
        if (error) {
          return res.status(400).send({
            success: false,
            msg: "error occured",
            error,
          });
        } else if (results.length > 0) {
          try {
            //update customer address history here
            db.query(
              authQueries.insertCustomerAddressHistory,
              {
                user_name: results[0].user_name,
                address_line1: results[0].address_line1,
                address_line2: results[0].address_line2,
                city_town_suburb: results[0].city_town_suburb,
                state_province: results[0].state_province,
                post_code: results[0].post_code,
                country: results[0].country,
                region: results[0].region,
                address_type: results[0].address_type,
                create_time: new Date(),
                update_time: null,
              },
              function (err, result) {
                if (err) {
                  return res.status(400).send({
                    success: false,
                    msg: "customer address updates failed due to internal error",
                  });
                } else {
                  var update_time = new Date();
                  var create_time = results[0].create_time;
                  //update content here
                  db.query(
                    authQueries.updateCustomerAddress,
                    [
                      address_line1,
                      address_line2,
                      city_town_suburb,
                      state_province,
                      post_code,
                      country,
                      region,
                      address_type,
                      update_time,
                      create_time,
                      user_name,
                    ],
                    function (err, result) {
                      if (err) {
                        return res.status(400).send({
                          success: false,
                          msg: "customer address updates failed due to internal error",
                        });
                      } else {
                        return res.status(200).send({
                          success: true,
                          msg: "customer address successfully updated!",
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

          //update customer address ends here
        } else {
          var cusomerAddress = {
            user_name: user_name,
            address_line1: address_line1,
            address_line2: address_line2,
            city_town_suburb: city_town_suburb,
            state_province: state_province,
            post_code: post_code,
            country: country,
            region: region,
            address_type: address_type,
            create_time: new Date(),
          };
          let inserted = await db.query(
            authQueries.insertCustomerAddress,
            cusomerAddress
          );
          if (inserted) {
            return res.status(200).send({
              success: true,
              msg: "customer address added successfully",
            });
          } else {
            return res.status(400).send({
              success: false,
              msg: `unable to add customer address due to internal error :${err}`,
            });
          }
        }
      }
    );
  } catch (err) {
    return res.status(500).send({
      success: false,
      msg: `unable to add customer address due to internal error :${err}`,
    });
  }
};

exports.upsertCustomerAddress = async (db, req, res) => {
  const {
    id,
    user_name,
    address_line1,
    address_line2,
    address_type,
    city_town_suburb,
    country,
    post_code,
    region,
    state_province,
  } = req.body;

  if (!user_name) {
    return res.status(200).send({
      success: false,
      msg: "user_name is required",
    });
  }

  if (!address_line1) {
    return res.status(200).send({
      success: false,
      msg: "address_line1 is required",
    });
  }

  if (!address_type) {
    return res.status(200).send({
      success: false,
      msg: "address_type is required",
    });
  }

  if (!city_town_suburb) {
    return res.status(200).send({
      success: false,
      msg: "city_town_suburb is required",
    });
  }

  if (!country) {
    return res.status(200).send({
      success: false,
      msg: "country is required",
    });
  }

  if (!post_code) {
    return res.status(200).send({
      success: false,
      msg: "post_code is required",
    });
  }

  if (!state_province) {
    return res.status(200).send({
      success: false,
      msg: "state_province is required",
    });
  }

  // We send uuid instead of integer for id when record is going to be created instead of updating
  // So that regex will be used to test if id is uuid or not, it is, we will update response msg accordingly.
  const uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/gi;

  const valuesToUpdate = {
    user_name: user_name,
    address_line1: address_line1,
    address_line2: address_line2,
    address_type: address_type,
    city_town_suburb: city_town_suburb,
    country: country,
    post_code: post_code,
    region: region,
    state_province: state_province,
    create_time: moment().toISOString(),
    update_time: moment().toISOString(),
  };

  const valuesInCaseOfDuplication = JSON.parse(JSON.stringify(valuesToUpdate));
  delete valuesInCaseOfDuplication.user_name;
  delete valuesInCaseOfDuplication.create_time;

  db.query(
    authQueries.upsertCustomerAddress,
    [valuesToUpdate, valuesInCaseOfDuplication],
    (err, result) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: `Unable to update customer address. Please check if address for this user already exists or not.`,
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: `${uuidRegex.test(id) ? 'Created' : 'Updated'} customer address successfully`,
      });
    }
  );
};

// Get Customer address
exports.getCustomerAddress = async (db, req, res) => {
  var user_name = req.body.user_name;
  try {
    if (!user_name) {
      return res.status(400).send({
        success: false,
        msg: "user_name required",
      });
    }

    //check address existence
    await db.query(
      authQueries.getCustomerAddress,
      user_name,
      async function (error, results) {
        if (error) {
          return res.status(400).send({
            success: false,
            msg: "error occured ",
            error,
          });
        } else if (results.length > 0) {
          return res.status(200).send({
            success: true,
            // never change this message
            msg: "Customer Address data found",
            data: results[0],
          });
        } else {
          return res.status(200).send({
            success: false,
            msg: "No data found ",
            data: [],
          });
        }
      }
    );
  } catch (err) {
    return res.status(500).send({
      success: false,
      msg: "something bad happened" + err,
    });
  }
};

// Get KYC Status
exports.getKycStatus = async (db, req, res) => {
  const user_name = req.body.user_name;

  try {
    if (!user_name) {
      return res.status(400).send({
        success: false,
        msg: "user_name required",
      });
    }
    await db.query(
      authQueries.getDocStatus,
      user_name,
      async function (error, results) {
        if (!results || !Array.isArray(results) || results.length < 1) {
          return res.status(200).send({
            success: false,
            msg: "KYC Process not started",
          });
        }
        let status = "";
        const {
          photo_matching_1 = null,
          photo_matching_2 = null,
          photo_matching_3 = null,
          text_matching_1 = null,
          text_matching_2 = null,
          text_matching_3 = null,
        } = results[0];

        let isPhotoMatching = false;
        // TODO: uncomment below line when we need to add text matching check back
        // let isTextMatching = false;

        // Check if any of photo_matching 1,2 or 3 column ending at "Valid"
        if (photo_matching_1 && typeof photo_matching_1 === "string") {
          isPhotoMatching =
            photo_matching_1.split(" ").reverse()[0] === "Valid";
        } else if (photo_matching_2 && typeof photo_matching_2 === "string") {
          isPhotoMatching =
            photo_matching_2.split(" ").reverse()[0] === "Valid";
        } else if (photo_matching_3 && typeof photo_matching_3 === "string") {
          isPhotoMatching =
            photo_matching_3.split(" ").reverse()[0] === "Valid";
        }

        // TODO: uncomment below line when we need to add text matching check back
        // if (parseInt(text_matching_1) === 1 || parseInt(text_matching_2) === 1 || parseInt(text_matching_3) === 1 ) {
        //     isTextMatching = true;
        // }

        if (results[0].non_photo_id_doc_validated == 1) {
          status = "Step 4 completed";
        } else if (
          results[0].selfie_doc_validated == 1 &&
          results[0].photo_id_doc_validated == 1 &&
          isPhotoMatching
          // TODO: uncomment below check when we need to add text matching check back
          // && isTextMatching
        ) {
          // all three image
          status = "Step 3 completed";
        } else if (
          results[0].passport_doc_validated == 1 ||
          results[0].driver_lic_doc_validated == 1
        ) {
          status = "Step 2 completed";
        } else {
          status = "Step 1 completed";
        }
        if (error) {
          return res.status(400).send({
            success: false,
            msg: "error occured ",
            error,
          });
        } else if (results.length > 0) {
          let passportPath, LicensePath, photoIdPath, selfiePath;
          try {
            let resultPassport = await getPassportPicture(db, user_name);

            if (resultPassport[0]) {
              passportPath = resultPassport[0].document_file_path;
            } else {
              passportPath = null;
            }
          } catch (e) {
            passportPath = null;
          }

          try {
            let resultLicense = await getLicencePicture(db, user_name);

            if (resultLicense[0]) {
              LicensePath = resultLicense[0].document_file_path;
            } else {
              LicensePath = null;
            }
          } catch (e) {
            LicensePath = null;
          }

          try {
            let resultPhotoID = await getPhotoIdPicture(db, user_name);

            if (resultPhotoID[0]) {
              photoIdPath = resultPhotoID[0].document_file_path;
            } else {
              photoIdPath = null;
            }
          } catch (e) {
            photoIdPath = null;
          }

          try {
            let resultSelfie = await getSelfie(db, user_name);

            if (resultSelfie[0]) {
              selfiePath = resultSelfie[0].document_file_path;
            } else {
              selfiePath = null;
            }
          } catch (e) {
            selfiePath = null;
          }

          return res.status(200).send({
            success: true,
            msg: status,
            passportImagePath: passportPath,
            licenseImagePath: LicensePath,
            photoIdImagePath: photoIdPath,
            selfieImagePath: selfiePath,
            data: results[0],
          });
        } else {
          return res.status(400).send({
            success: false,
            msg: "No data found ",
            data: [],
          });
        }
      }
    );

    //check address existence
  } catch (err) {
    return res.status(500).send({
      success: false,
      msg: "something bad happened" + err,
    });
  }
};

// Store Customer wallet
exports.storeCustomerWallet = async (db, req, res) => {
  //required fields

  var user_name = req.body.user_name;
  var account_name = req.body.account_name;
  var wallet_password = req.body.wallet_password;
  var wallet_address = req.body.wallet_address;
  var wallet_publickey = req.body.wallet_publickey;
  var wallet_type = req.body.wallet_type;
  var wallet_status = req.body.wallet_status;

  try {
    if (!user_name) {
      return res.status(400).send({
        success: false,
        msg: "user_name required",
      });
    }


    if (!wallet_password) {
      return res.status(400).send({
        success: false,
        msg: "wallet_password required",
      });
    }
    if (!wallet_address) {
      return res.status(400).send({
        success: false,
        msg: "wallet_address required",
      });
    }
    if (!wallet_publickey) {
      return res.status(400).send({
        success: false,
        msg: "wallet_publickey required",
      });
    }

    if (!wallet_type) {
      return res.status(400).send({
        success: false,
        msg: "wallet_type required",
      });
    }

    await db.query(
      walletQueries.getCustomerWalletByUsername,
      user_name,
      async function (error, results) {
        if (error) {
          return res.status(400).send({
            success: false,
            msg: "error occured",
            error,
          });
        } else {
          // const hash = bcrypt.hashSync(wallet_password, 8);
          const hash = CryptoJS.SHA256(wallet_password).toString(
            CryptoJS.enc.Hex
          );

          var customerWallet = {
            user_name: user_name,
            account_name: account_name,
            wallet_password: hash,
            account_id: wallet_address,
            public_key: wallet_publickey,
            wallet_type: wallet_type,
            mintable_wallet: "0",
            wallet_status: "Valid",
            create_time: new Date(),
          };

          let inserted = await db.query(
            walletQueries.insertWallet,
            customerWallet
          );
          if (inserted) {
            return res.status(200).send({
              success: true,
              msg: "customer wallet added successfully",
            });
          } else {
            return res.status(400).send({
              success: false,
              msg: `unable to add customer wallet due to internal error :${err}`,
            });
          }
        }
      }
    );
  } catch (err) {
    return res.status(500).send({
      success: false,
      msg: `unable to add customer wallet due to internal error :${err}`,
    });
  }
};


exports.updateMiner = async (db, req, res) => {
  console.log("req.body", req.body)

}

// Verify token of registering user
exports.verifyToken = async (db, req, res) => {
  const token = req.params.token;

  db.query(authQueries.getToken, token, async function (error, user) {
    if (error) {
      return res.status(400).send({
        success: false,
        message: "unexpected error occured",
      });
    } else if (user.length == 0) {
      return res.status(400).send({
        success: false,
        message: "invalid token",
      });
    } else {
      if (user[0].isVerified == 0) {
        db.query(
          "UPDATE users SET isVerified = ? WHERE `users`.`id` = ? ",
          [1, user[0].id],
          function (err, user) {
            if (user) {
              return res.status(200).send({
                success: true,
                message: "account activated",
              });
            } else {
              return res.status(400).send({
                success: true,
                message: "account not activated, due to bad error",
              });
            }
          }
        );
      } else {
        return res.status(400).send({
          success: true,
          message: "user already verified",
        });
      }
    }
  });
};

// Verify token of registering user
exports.verifyOtpToken = async (db, req, res) => {
  const token = req.body.token;
  let authValue = req.body.authValue;
  authValue;

  db.query(
    authQueries.phoneTokenIdentification,
    [token, authValue],
    async function (error, user) {
      if (error) {
        return res.status(400).send({
          success: false,
          message: "unexpected error occured",
        });
      } else if (user.length == 0) {
        return res.status(400).send({
          success: false,
          message: "There is not token against this mobile number",
        });
      } else {
        //if (user[0].isVerified == 0) {
        // check token expiration
        // get utc date
        //console.log(" user[0].otp_create_time", user[0].otp_create_time, config.otpExpireTime)

        // var utcMoment = moment.utc();
        // var utcDate = new Date(utcMoment.format());

        // var diff =
        //   (utcDate.getTime() - user[0].otp_create_time.getTime()) / 1000;
        // const diffInMinute = diff / 60;
        // console.log("diff", diff)
        // if (diffInMinute > config.otpExpireTime) {
        //   return res.status(400).send({
        //     success: false,
        //     message: "otp code expired click to send again",
        //   });
        // }

        db.query(
          "UPDATE users SET isVerified = ?,token=? WHERE `users`.`id` = ? ",
          [1, 0, user[0].id],
          function (err, user) {
            if (user) {
              return res.status(200).send({
                success: true,
                message: "Your account is successfully verfied",
              });
            } else {
              return res.status(400).send({
                success: true,
                message: "account not activated, due to bad error",
              });
            }
          }
        );
        // }
        // else {
        //   return res.status(400).send({
        //     success: true,
        //     message: "user already verified",
        //   });
        // }
      }
    }
  );
};

// Verify token of registering user
exports.resendOtpToken = async (db, req, res) => {
  const authValue = req.body.authValue;
  const authType = req.body.authType;
  if (authType == "Phone") {
    db.query(
      authQueries.getUsersByPhone,
      authValue,
      async function (error, user) {
        if (error) {
          return res.status(400).send({
            success: false,
            message: "unexpected error occured",
          });
        } else if (user.length == 0) {
          return res.status(400).send({
            success: false,
            message: "invalid user",
          });
        } else {
          let beforeUpdateUser;
          // user find
          if (user[0]) {
            beforeUpdateUser = user[0];
            // update the user with new otp code
            var utcMoment = moment.utc();
            var utcDate = new Date(utcMoment.format());
            const otpNumber = randomInt(100000, 999999);
            console.log(user[0].mobile_number, utcDate, otpNumber);
            db.query(
              "UPDATE users SET token = ?, otp_create_time = ?  WHERE `users`.`mobile_number` = ? ",
              [otpNumber, utcDate, user[0].mobile_number],
              async function (err, user) {
                if (user) {
                  try {
                    await sendMessage(
                      authValue,
                      `Your otp verification number for nucoin is : ${otpNumber}  please verify this to complete the process`
                    );
                    return res.status(200).send({
                      success: true,
                      msg: "Otp code send again",
                    });
                  } catch (e) {
                    //back to previous stage
                    try {
                      db.query(
                        "UPDATE users SET token = ?, otp_create_time = ?  WHERE `users`.`mobile_number` = ? ",
                        [
                          beforeUpdateUser.token,
                          beforeUpdateUser.create_time,
                          beforeUpdateUser.mobile_number,
                        ]
                      );
                    } catch (e) { }

                    return res.status(400).send({
                      success: false,
                      message:
                        "Fail to send message due to some internal server reason",
                    });
                  }
                } else {
                  return res.status(400).send({
                    success: true,
                    message: "Fail to send otp",
                  });
                }
              }
            );
          } else {
            return res.status(400).send({
              success: true,
              message: "There is some server error",
            });
          }
        }
      }
    );
  } // complete auth type phone
  else if (authType === "Email") {
    db.query(
      authQueries.getUsersByEmail,
      authValue,
      async function (error, user) {
        if (error) {
          return res.status(400).send({
            success: false,
            message: "unexpected error occured",
          });
        } else if (user.length == 0) {
          return res.status(400).send({
            success: false,
            message: "invalid user",
          });
        } else {
          let beforeUpdateUser;
          // user find
          if (user[0]) {
            beforeUpdateUser = user[0];
            // update the user with new otp code
            var utcMoment = moment.utc();
            var utcDate = new Date(utcMoment.format());
            const otpNumber = randomInt(100000, 999999);
            //console.log(user[0].mobile_number, utcDate, otpNumber);
            db.query(
              "UPDATE users SET token = ?, otp_create_time = ?  WHERE `users`.`email` = ? ",
              [otpNumber, utcDate, user[0].email],
              async function (err, user) {
                if (user) {
                  emailUtility.transporter.sendMail(
                    emailUtility.mailOptions(
                      authValue,
                      config.otp.resendOtpSubject,
                      config.otp.template.emailForgotHtmlOtpResend(otpNumber)
                    ),
                    async (error, info) => {
                      if (error) {
                        try {
                          db.query(
                            "UPDATE users SET token = ?, otp_create_time = ?  WHERE `users`.`email` = ? ",
                            [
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
                          message: "Otp code send again",
                        });
                      }
                    }
                  );
                } else {
                  return res.status(400).send({
                    success: true,
                    message: "Fail to send otp",
                  });
                }
              }
            );
          } else {
            return res.status(400).send({
              success: true,
              message: "There is some server error",
            });
          }
        }
      }
    );
  }
};

///

exports.verifyOtpTokenForgetPassword = async (db, req, res) => {
  let token = req.body.token;
  let authValue = req.body.authValue;
  let authType = req.body.authType;

  if (authType === "Email") {
    db.query(
      authQueries.emailTokenIdentification,
      [token, authValue],
      async function (error, user) {
        if (error) {
          return res.status(400).send({
            success: false,
            message: "unexpected error occured",
          });
        } else if (user.length == 0) {
          return res.status(400).send({
            success: false,
            message: "invalid token",
          });
        } else if (user[0]) {
          var utcMoment = moment.utc();
          var utcDate = new Date(utcMoment.format());

          var diff =
            (utcDate.getTime() - user[0].otp_create_time.getTime()) / 1000;
          const diffInMinute = diff / 60;

          if (diffInMinute > config.otpExpireTime) {
            return res.status(400).send({
              success: false,
              message:
                "Your otp code is expired.Click send again link below to get new otp",
            });
          }
          return res.status(200).send({
            success: true,
            message: "otp verified",
          });
        }
      }
    );
  } else if ((authType = "Phone")) {
    db.query(
      authQueries.phoneTokenIdentification,
      [token, authValue],
      async function (error, user) {
        console.log("token", token, authValue, authType);
        if (error) {
          return res.status(400).send({
            success: false,
            message: "unexpected error occured",
          });
        } else if (user.length == 0) {
          return res.status(400).send({
            success: false,
            message: "invalid token",
          });
        } else if (user[0]) {
          var utcMoment = moment.utc();
          var utcDate = new Date(utcMoment.format());

          var diff =
            (utcDate.getTime() - user[0].otp_create_time.getTime()) / 1000;
          const diffInMinute = diff / 60;

          if (diffInMinute > config.otpExpireTime) {
            return res.status(400).send({
              success: false,
              message:
                "Your otp code is expired.Click send again link below to get new otp",
            });
          }

          return res.status(200).send({
            success: true,
            message: "otp verified",
          });
        }
      }
    );
  }
};

///

// const getUserByUsername = (db, user_name) => {
//   db.query(
//     `select * from users where user_name = "${user_name}"`,
//     async function (error, result, fields) {
//       if (error) {
//         console.log("error", error);
//         return res.status(400).send({
//           success: false,
//           msg: "There is something wrong",
//         });
//       } else {
//         if (result[0]) {
//           return res.status(400).send({
//             success: false,
//             msg: "my username already exist",
//           });
//         }
//       }
//     }
//   );
// };

exports.resendOtpTokenOnLogin = async (db, req, res) => {
  const authValue = req.body.authValue;
  const authType = req.body.authType;
  if (authType == "Phone") {
    db.query(
      authQueries.getUsersByPhone,
      authValue,
      async function (error, user) {
        if (error) {
          return res.status(400).send({
            success: false,
            message: "unexpected error occured",
          });
        } else if (user.length == 0) {
          return res.status(400).send({
            success: false,
            message: "invalid user",
          });
        } else {
          let beforeUpdateUser;
          // user find
          if (user[0]) {
            beforeUpdateUser = user[0];
            // update the user with new otp code
            var utcMoment = moment.utc();
            var utcDate = new Date(utcMoment.format());
            const otpNumber = randomInt(100000, 999999);
            console.log(user[0].mobile_number, utcDate, otpNumber);
            db.query(
              "UPDATE users SET token = ?, otp_create_time = ?  WHERE `users`.`mobile_number` = ? ",
              [otpNumber, utcDate, user[0].mobile_number],
              async function (err, user) {
                console.log("authValue", authValue, user[0]);
                if (user) {
                  try {
                    try {
                      await sendMessage(
                        authValue,
                        `Your otp verification number for nucoin is : ${otpNumber}  please verify this to complete the process`
                      );
                    } catch (e) { }
                    // email is well
                    try {
                      emailUtility.transporter.sendMail(
                        emailUtility.mailOptions(
                          beforeUpdateUser.email,
                          config.otp.loginSubject,
                          config.otp.template.emailLoginOtp(otpNumber)
                        )
                      );
                    } catch (e) { }

                    //
                    return res.status(200).send({
                      success: true,
                      msg: "Otp code send again",
                    });
                  } catch (e) {
                    console.log("error is 1", e);
                    //back to previous stage
                    try {
                      db.query(
                        "UPDATE users SET token = ?, otp_create_time = ?  WHERE `users`.`mobile_number` = ? ",
                        [
                          beforeUpdateUser.token,
                          beforeUpdateUser.create_time,
                          beforeUpdateUser.mobile_number,
                        ]
                      );
                    } catch (e) {
                      console.log("error is", e);
                    }

                    return res.status(400).send({
                      success: false,
                      message:
                        "Fail to send message due to some internal server reason",
                    });
                  }
                } else {
                  return res.status(400).send({
                    success: true,
                    message: "Fail to send otp",
                  });
                }
              }
            );
          } else {
            return res.status(400).send({
              success: false,
              message: "There is some server error",
            });
          }
        }
      }
    );
  } // complete auth type phone
};

//////

exports.checkUserExistOnExchange = async (db, req, res) => {
  try {
    let user = await getUserFromLedgerExchange(
      db,
      req.body.email,
      req.body.phone
    );

    if (user.length !== 0) {
      return res.status(200).send({
        success: true,
        msg: "user exist",
      });
    } else {
      return res.status(200).send({
        success: true,
        msg: "user not exist",
      });
    }
  } catch (e) {
    return res.status(400).send({
      success: false,
      msg: "There is some problem to get user exchange status",
      error: e,
    });
  }
};

// send otp

exports.sendOtpTokenToMobile = async (db, req, res) => {
  const authValue = req.body.authValue;
  const authType = req.body.authType;
  let email
  console.log("authValue", req.body)
  try {
    if (authType == "Phone") {
      db.query(
        authQueries.getUsersByPhone,
        authValue,
        async function (error, user) {
          if (error) {
            return res.status(400).send({
              success: false,
              message: "unexpected error occured",
            });
          } else if (user.length == 0) {
            return res.status(400).send({
              success: false,
              message: "No user exist against the given phone number",
            });
          } else {
            let beforeUpdateUser;
            // user find
            if (user[0]) {

              email = user[0].email
              console.log("email is", email)
              // update the user with new otp code
              var utcMoment = moment.utc();
              var utcDate = new Date(utcMoment.format());
              const otpNumber = randomInt(100000, 999999);
              console.log("USER", user[0].mobile_number, utcDate, otpNumber);
              db.query(
                "UPDATE users SET token = ?, otp_create_time = ?  WHERE `users`.`mobile_number` = ? ",
                [otpNumber, utcDate, user[0].mobile_number],
                async function (err, user) {
                  if (user) {




                    let emailFail = false, phoneFail = false
                    try {
                      try {

                        await sendMessage(
                          authValue,
                          `Your otp verification number for nftCity is : ${otpNumber}.Please put this number to given box to complete the process.Thanks!`
                        );

                      }
                      catch (e) {
                        console.log("phone fail", e)
                        phoneFail = true

                      }

                      // send email as well
                      try {
                        console.log("email pass")
                        await emailUtility.transporter.sendMail(
                          emailUtility.mailOptions(
                            email,
                            config.otp.signupSubject,
                            config.otp.template.emailSignupOtp(otpNumber)
                          )
                        );


                      }
                      catch (e) {
                        console.log("email fail", e)
                        emailFail = true
                      }
                      if (emailFail === true && phoneFail === true) {
                        console.log("both fail")
                        authQueries.deleteUser(email);
                        return res.status(400).send({
                          success: false,
                          message: "Fail to send otp verification message",
                        });

                      }
                      else {
                        console.log("both pass")

                        return res.status(200).send({
                          success: true,
                          message: "Otp code send to your mobile Please verify this to activate the account",

                        });
                      }



                    } catch (e) {
                      console.log("errror isdddd", error)
                      //authQueries.deleteUser(email);

                      return res.status(400).send({
                        success: false,
                        message: "Fail to send otp verification message",
                      });
                    }


                    // end of user
                  } else {
                    return res.status(400).send({
                      success: true,
                      message: "There is some server error",
                    });
                  }
                }
              );
            } else {
              return res.status(400).send({
                success: true,
                message: "There is some server error",
              });
            }
          }
        }
      );
    } // complete auth type phone


  }
  catch (e) {
    return res.status(400).send({
      success: true,
      message: "There is some server error",
    });

  }

};


exports.updateMinerRegistrationStatus = async (db, req, res) => {



  const _data = await jwt.decode(req.params.token)

  try {
    let username = await getUserByUsername(db, _data.user_name)
    if (username[0].miner_fees_received === 1) {
      return res.status(200).send({
        success: true,
        message: "This user is already active as a miner",
      });
    }
    else {



      //update the status in db

      let datetime = moment().format('YYYY-MM-DD  HH:mm:ss.000');

      try {
        const updateRes = await updateMinerStatus(db, _data.user_name, datetime)
        if (updateRes.affectedRows === 1) {
          let email = _data.email
          let receipent = _data.receipenEmail


          /////
          emailUtility.transporter.sendMail(
            emailUtility.mailOptions(email, config.otp.walletRegistration, config.otp.template.emailForMinerRegistrationSuccessToUser(username[0].first_name,
              username[0].last_name,
              username[0].mobile_number,
              username[0].user_name,

              _data.walletAddress,
              _data.balance

            )),
            async (error, info) => {
              if (error) {

                return res.status(400).json({
                  success: false,
                  message:
                    "Fail to send email due to some internal server issue",
                });
              } else {

                return res.status(200).send({
                  success: true,
                  message: "We successfully activate the miner and email is also send to user and you can also check your email for confirmation of activation",
                });
              }
            }
          );



          emailUtility.transporter.sendMail(
            emailUtility.mailOptions(receipent, config.otp.walletRegistration, config.otp.template.emailForMinerRegistrationSuccessToAdmin(username[0].first_name,
              username[0].last_name,
              username[0].mobile_number,
              username[0].user_name,
              _data.walletAddress,
              _data.balance,
              username[0].email,

            )),
            async (error, info) => {
              if (error) {


              } else {


              }
            }
          );
        }
        else {
          return res.status(400).send({
            success: false,
            message: "fail to update miner",
          });
        }

      }
      catch (e) {
        console.log("errr", e)
        return res.status(400).send({
          success: false,
          message: "fail to update miner",
        });
      }
    }
  }
  catch (e) {
    return res.status(400).send({
      success: false,
      message: "There is some to get user information",
    });
  }



}

// resend otp token on both medium
exports.getEmailMessage = async (db, req, res) => {
  try {
    let response = await getEmailMessages(db, req.query.usedBy, req.query.category)
    return res.status(200).send({
      success: true,
      message: "Get Successfully",
      data: response
    });

  }
  catch (e) {
    console.log("error is", e)
    return res.status(400).send({
      success: false,
      message: "There is some error to load data",
    });

  }

}

exports.checkMinerCategory = async (db, kycdb, req, res) => {
  try {
    let data = await getWalletMinerStatus(kycdb, req.query.address)
    console.log("data is", data)
    if (data.length === 0) {
      return res.status(200).send({
        success: true,
        message: "Data get succefully",
        data: null
      });
    }
    else {
      if (data) {
        return res.status(200).send({
          success: true,
          message: "Data get succefully",
          data: data[0]
        });
      }

    }
  }
  catch (e) {

    return res.status(200).send({
      success: false,
      message: "There is some error to get wallet miner status",

    });


  }
}


exports.resendOtpTokenOnBoth = async (db, req, res) => {
  const authValue = req.body.authValue;
  const authValue1 = req.body.authValue1;

  db.query(
    authQueries.getUsersByPhone,
    authValue,
    async function (error, user) {
      if (error) {
        return res.status(400).send({
          success: false,
          message: "unexpected error occured",
        });
      } else if (user.length == 0) {
        return res.status(400).send({
          success: false,
          message: "invalid user",
        });
      } else {
        let beforeUpdateUser;
        // user find
        if (user[0]) {
          beforeUpdateUser = user[0];
          // update the user with new otp code
          var utcMoment = moment.utc();
          var utcDate = new Date(utcMoment.format());
          const otpNumber = randomInt(100000, 999999);
          console.log(user[0].mobile_number, utcDate, otpNumber);
          db.query(
            "UPDATE users SET token = ?, otp_create_time = ?  WHERE `users`.`mobile_number` = ? ",
            [otpNumber, utcDate, user[0].mobile_number],
            async function (err, user) {
              if (user) {
                let emailFail = false, phoneFail = false
                try {
                  try {
                    console.log("phone pass")
                    await sendMessage(
                      authValue,
                      `Your otp verification number for nucoin is : ${otpNumber}  please verify this to complete the process`
                    );
                  }
                  catch (e) {


                    phoneFail = true
                  }

                  try {
                    console.log("email pass")
                    await emailUtility.transporter.sendMail(
                      emailUtility.mailOptions(
                        authValue1,
                        config.otp.resendOtpSubject,
                        config.otp.template.emailSignupOtp(otpNumber)
                      )
                    );

                  }
                  catch (e) {
                    console.log("email fail")
                    emailFail = true
                  }
                  if (emailFail === true && phoneFail === true) {
                    console.log("overall fail")
                    try {
                      db.query(
                        "UPDATE users SET token = ?, otp_create_time = ?  WHERE `users`.`mobile_number` = ? ",
                        [
                          beforeUpdateUser.token,
                          beforeUpdateUser.create_time,
                          beforeUpdateUser.mobile_number,
                        ]
                      );
                    } catch (e) { }

                    return res.status(400).send({
                      success: false,
                      message:
                        "Fail to send message due to some internal server reason",
                    });

                  }
                  else {
                    console.log("overall pass")
                    return res.status(200).send({
                      success: true,
                      message: "Otp code send again",
                    });

                  }


                }
                catch (e) {
                  //back to previous stage
                  try {
                    db.query(
                      "UPDATE users SET token = ?, otp_create_time = ?  WHERE `users`.`mobile_number` = ? ",
                      [
                        beforeUpdateUser.token,
                        beforeUpdateUser.create_time,
                        beforeUpdateUser.mobile_number,
                      ]
                    );
                  } catch (e) { }

                  return res.status(400).send({
                    success: false,
                    message:
                      "Fail to send message due to some internal server reason",
                  });
                }
              } else {
                return res.status(400).send({
                  success: true,
                  message: "Fail to send otp",
                });
              }
            }
          );
        } else {
          return res.status(400).send({
            success: true,
            message: "There is some server error",
          });
        }
      }
    }
  );


};

exports.sendWalletEmail = async (db, req, res) => {
  try {


    // update the miner status
    let datetime = moment().format('YYYY-MM-DD  HH:mm:ss.000');

    try {
      let emailSubject
      if (req.body.message === 'Coins have been transferred to your wallet, please proceed to register your miner account using the same wallet') {

        await updateMinerStatus(db, req.body.userName, datetime)
        emailSubject = "Miner Account Registration"
      }


      else {
        emailSubject = config.otp.receiveCoin
      }

      await emailUtility.transporter.sendMail(
        emailUtility.mailOptions(
          req.body.email,
          emailSubject,
          config.otp.template.coinRecieved(req.body.firstName, req.body.lastName, req.body.mobileNumber, req.body.userName, req.body.wallet, req.body.previousBalance, req.body.newBalance, req.body.message)
        )
      );
      // Send email to admin as well

      const myEmail = await getPlatformEmailCoinTransfer(db)

      let receipent, subject
      for (var i = 0; i < myEmail.length; i++) {

        if (req.body.message === 'Coins have been transferred to your wallet') {
          subject = "Coin Transfered"
        }
        else {
          subject = myEmail[i].email_subject
        }
        receipent = myEmail[i].email

        await emailUtility.transporter.sendMail(
          emailUtility.mailOptions(
            receipent,
            subject,
            config.otp.template.coinRecieved(req.body.firstName, req.body.lastName, req.body.mobileNumber, req.body.userName, req.body.wallet, req.body.previousBalance, req.body.newBalance, req.body.message)
          )
        );

      }

      return res.status(200).send({
        success: true,
        message: "Email send successfully",
      });
    }
    catch (e) {
      return res.status(200).send({
        success: true,
        message: "Fail to send",
      });

    }


  }

  catch (e) {
    return res.status(400).send({
      success: true,
      message: "Email send fail",
    });
  }
  // send to admin as well

}


exports.sendReferralEail = async (db, req, res) => {
  console.log("body", req.body)
  try {


    // update the miner status
    let datetime = moment().format('YYYY-MM-DD  HH:mm:ss.000');

    try {
      let emailSubject

      emailSubject = config.otp.ReferralAmountReceived


      await emailUtility.transporter.sendMail(
        emailUtility.mailOptions(
          req.body.email,
          emailSubject,
          config.otp.template.referralRecieved(req.body.firstName, req.body.lastName, req.body.mobileNumber, req.body.userName, req.body.wallet, req.body.previousBalance, req.body.newBalance, req.body.message, req.body.referalUser, req.body.commisionAmount, req.body.email)
        )
      );
      // Send email to admin as well

      const myEmail = await getPlatformEmailByCategory(db, "Commission_Payment")
      console.log("my Email", myEmail)
      let receipent, subject
      for (var i = 0; i < myEmail.length; i++) {


        subject = myEmail[i].email_subject

        receipent = myEmail[i].email
        console.log("subject", subject, receipent)

        await emailUtility.transporter.sendMail(
          emailUtility.mailOptions(
            receipent,
            subject,
            config.otp.template.referralRecieved(req.body.firstName, req.body.lastName, req.body.mobileNumber, req.body.userName, req.body.wallet, req.body.previousBalance, req.body.newBalance, req.body.message, req.body.referalUser, req.body.commisionAmount, req.body.email)
          )
        );

      }

      return res.status(200).send({
        success: true,
        message: "Email send successfully",
      });
    }
    catch (e) {
      return res.status(200).send({
        success: true,
        message: "Fail to send",
      });

    }


  }

  catch (e) {
    return res.status(400).send({
      success: true,
      message: "Email send fail",
    });
  }
  // send to admin as well

}

//

exports.getUserReferralCode = async (db, blockchainDB, req, res) => {
  try {
    const { username } = req.query;

    if (!username) {
      return res.status(400).send({
        success: false,
        msg: 'username is required',
      });
    }

    let referal = await getReferralUser(db, username)
    if (!referal || !Array.isArray(referal) || !referal.length) {
      return res.status(400).send({
        success: false,
        msg: `No referral code present for ${username}`,
        referral: referal
      });
    }

    const { reference_code } = referal[0];

    if (!reference_code) {
      return res.status(400).send({
        success: false,
        msg: `No referral code present for ${username}`,
        referral: referal
      })
    }

    return res.status(200).send({
      success: true,
      message: "Your referral code get successfully",
      data: { referralCode: reference_code, username: req.query.username }
    });
  } catch (e) {
    console.log("error", e)
    return res.status(400).send({
      success: false,
      msg: "Error in wallet detail checking",
    });
  }

}

exports.getUserReferralCodeV2 = async (db, blockchainDB, req, res) => {
  try {
    const { username } = req.params;

    if (!username) {
      return res.status(400).send({
        success: false,
        msg: 'username is required',
      });
    }

    let referral = await getReferralUser(db, username)
    if (!referral || !Array.isArray(referral) || !referral.length) {
      return res.status(400).send({
        success: false,
        msg: `No referral code present for ${username}`,
        referral: referral
      });
    }

    const { reference_code, reference_user_wallet } = referral[0];

    if (!reference_code) {
      return res.status(400).send({
        success: false,
        msg: `No referral code present for ${username}`,
        referral: referral
      })
    }

    return res.status(200).send({
      success: true,
      message: "Your referral code fetched successfully",
      data: { referralCode: reference_code, username: username, wallet: reference_user_wallet }
    });
  } catch (e) {
    return res.status(400).send({
      success: false,
      msg: "Error in wallet detail checking",
    });
  }

}

exports.createAndStoreReferralCode = async (db, blockchainDB, req, res) => {
  let referralCode = referralCodeGenerator.alpha('lowercase', 12)

  const { wallet_address, username } = req.body;

  try {
    // Check if wallet exists and belongs to this user so that we can later on assign code to this user and wallet
    const walletExists = await checkWalletExist(blockchainDB, wallet_address, username)

    if (walletExists.length === 0) {
      return res.status(200).send({
        success: false,
        message: "Your wallet and username are not matching with each other",
      });
    }
  } catch (e) {
    return res.status(400).send({
      success: false,
      msg: "Error in wallet detail checking",
    });
  }

  try {
    let referal = await getReferralUser(db, username)

    if (referal.length > 0) {
      // This means referral code already exists so return that only instead of creating new one
      const { reference_user_wallet, reference_code } = referal[0];
      return res.status(200).send({
        success: false,
        codeAlreadyExist: true,
        message: "This user referral code already exist",
        data: {
          wallet: reference_user_wallet,
          reference_code: reference_code,
        }
      });
    }

    // This means that referral code doesn't already exists so create and return new code
    await storeReferralUser(db, wallet_address, username, referralCode)

    // send get user email and email to user
    let user = await getUserByUsername(db, username)
    let message = await getReceipentMessageFromCategory(db, "reference_user_email")

    let msgText = message[0].message_text
    let userEmail = user[0]
    let email = userEmail.email

    // send email to user
    emailUtility.transporter.sendMail(
        emailUtility.mailOptions(
            email,
            config.otp.ReferralCode,
            config.otp.template.referalCodeTemplate(referralCode, msgText)
        )
    );

    // send email to backoffice
    const myEmail = await getPlatformEmailByCategory(db, "Referral_Code")


    let receipent, subject
    for (var i = 0; i < myEmail.length; i++) {
      receipent = myEmail[i].email
      subject = myEmail[i].email_subject
      emailUtility.transporter.sendMail(
          emailUtility.mailOptions(
              receipent,
              subject,
              config.otp.template.referalCodeTemplateAdmin(username)
          )
      );
    }

    return res.status(200).send({
      success: true,
      message: "Referral code generated successfully",
      data: { referralCode: referralCode, username: username }
    });
  }
  catch (e) {
    return res.status(400).send({
      success: false,
      message: "There was some issue in generating referral code. Please try again",
      error: e,
    });
  }
}

exports.updateUserReferralWallet = async (db, blockchainDB, req, res) => {
  const { username, wallet_address } = req.body;

  if (!username) {
    return res.status(400).send({
      success: false,
      msg: 'username is required',
    });
  }

  if (!wallet_address) {
    return res.status(400).send({
      success: false,
      msg: 'wallet_address is required',
    });
  }

  try {
    const referral = await getReferralUser(db, username)
    if (!referral || !Array.isArray(referral) || !referral.length) {
      return res.status(200).send({
        success: false,
        msg: `Unable to update wallet as no referral code exists for ${username}`
      });
    }
  } catch (e) {
    return res.status(200).send({
      success: false,
      message: 'Unable to check existing referral wallet and code',
      error: e,
    });
  }

  try {
    await updateReferralWallet(db, wallet_address, username);
    return res.status(200).send({
      success: true,
      message: `Referral wallet updated successfully for user ${username}`,
    });
  } catch (e) {
    return res.status(200).send({
      success: false,
      message: 'Unable to update referral wallet successfully',
      error: e,
    });
  }
};

exports.getReferralWalletByReferenceCode = async (db, blockchainDB, req, res) => {


  try {
    let data = await getReferralUserWalletFromReferenceCode(db, req.query.referenceCode)
    if (data.length !== 0) {
      return res.status(200).send({
        success: false,
        message: "Your referral wallet detail get successfully",
        data: data[0]

      });

    }
    else {
      return res.status(200).send({
        success: false,
        message: "Your referral detail get successfully",
        data: null

      });

    }

  } catch (e) {
    console.log("error", e)
    return res.status(400).send({
      success: false,
      msg: "Error in wallet detail checking",
    });
  }

}

exports.updateReferral = async (db, blockchainDB, req, res) => {


  try {
    console.log("req.body.username", req.body.username)
    let data = await updateReferralUserStatus(db, req.body.username)
    if (data.length !== 0) {
      return res.status(200).send({
        success: false,
        message: "Your referral wallet detail get successfully",
        data: data[0]

      });

    }
    else {
      return res.status(200).send({
        success: false,
        message: "Your referral detail get successfully",
        data: null

      });

    }

  } catch (e) {
    console.log("error", e)
    return res.status(400).send({
      success: false,
      msg: "Error in wallet detail checking",
    });
  }

}



exports.getUserReferralWallet = async (db, blockchainDB, req, res) => {


  try {
    let data = await getReferralUserWallets(db, req.query.referral_user)
    if (data.length !== 0) {
      return res.status(200).send({
        success: false,
        message: "Your referral detail get successfully",
        data: data[0]

      });

    }
    else {
      return res.status(200).send({
        success: false,
        message: "Your referral detail get successfully",
        data: null

      });

    }

  } catch (e) {
    console.log("error", e)
    return res.status(400).send({
      success: false,
      msg: "Error in wallet detail checking",
    });
  }

}


exports.generateReferral = async (db, blockchainDB, req, res) => {
  let referalCode = referralCodeGenerator.alpha('lowercase', 12)


  try {
    let username = await checkWalletExist(blockchainDB, req.query.wallet, req.query.username)


    if (username.length === 0) {
      return res.status(400).send({
        success: false,
        message: "Your wallet and username not matched each other",
      });
    }
    else {
      try {
        let referal = await getReferralUser(db, req.query.username)

        if (referal.length !== 0) {
          const { reference_user_wallet, reference_code } = referal[0];
          return res.status(200).send({
            success: true,
            message: "This user referral code already exist",
            data: {
              wallet: reference_user_wallet,
              reference_code: reference_code,
            }
          });
        }
        else {

          await storeReferralUser(db, req.query.wallet, req.query.username, referalCode)
          //send get user email and email to user
          //lassii
          try {
            let user = await getUserByUsername(db, req.query.username)
            let message = await getReceipentMessageFromCategory(db, "reference_user_email")

            let msgText = message[0].message_text
            let userEmail = user[0]
            let email = userEmail.email

            // send email to user
            emailUtility.transporter.sendMail(
              emailUtility.mailOptions(
                email,
                config.otp.ReferralCode,
                config.otp.template.referalCodeTemplate(referalCode, msgText)
              )
            );
            // send email to backoffice
            const myEmail = await getPlatformEmailByCategory(db, "Referral_Code")


            let receipent, subject
            for (var i = 0; i < myEmail.length; i++) {
              receipent = myEmail[i].email
              subject = myEmail[i].email_subject
              emailUtility.transporter.sendMail(
                emailUtility.mailOptions(
                  receipent,
                  subject,
                  config.otp.template.referalCodeTemplateAdmin(req.query.username)
                )
              );

            }

          }
          catch (e) {
            console.log("errro", e)

          }


          return res.status(200).send({
            success: true,
            message: "Referral code generated succesffully",
            data: { referralCode: referalCode, username: req.query.username }
          });
        }
      }
      catch (e) {
        console.log("error", e)
        return res.status(400).send({
          success: false,
          message: "There is some issue to generate Referral code",

        });

      }
    }

  } catch (e) {
    return res.status(400).send({
      success: false,
      msg: "Error in wallet detail checking",
    });
  }

  // save referall in database
  // store referal user in db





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

async function getUserByPhone(db, mobile_number) {
  console.log("mobile_number", mobile_number);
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

async function getUserByEmail(db, email) {
  console.log("email", email);
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from users where email = "${email}"`,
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

async function getUserCountryByIsoCode(db, countryCode) {
  console.log("countrCode", countryCode);
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from country where country_iso_code = "${countryCode}"`,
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

async function getOtpToggle(kyc_db, db, userCountry) {
  return new Promise(function (resolve, reject) {
    // check toggle value from the platform
    try {
      kyc_db.query(
        `select toggle_signup_otp from workflow_toggle`,
        function (error, result, fields) {
          if (error) {
            console.log("here1", error);

            reject("There is something wrong in getting toggle status");
            return;
          } else {
            // if platform otp off then return with o
            if (result[0].toggle_signup_otp === 0) {
              resolve(0);
            }
            // if platform toggle on
            else {
              console.log("i am not going to else");
              try {
                db.query(
                  `select toggle_signup_otp from country where country_name="${userCountry}"`,
                  function (error, resultCountry, fields) {
                    if (error) {
                      console.log("here2", error);
                      reject(
                        "There is something wrong in getting toggle status"
                      );
                    } else {
                      // if country signup otp off then return 0
                      if (resultCountry[0].toggle_signup_otp === 0) {
                        console.log("i am in country if");

                        resolve(0);
                      }
                      // if country otp on then we will return 1
                      else {
                        console.log("i am in country else");
                        resolve(1);
                      }
                    }
                  }
                );
              } catch (e) {
                console.log("here3", error);
                reject("There is something wrong in getting toggle status");
              }
            }
            // get country toggle
          }
        }
      );
    } catch (e) {
      console.log("here4", e);
      reject("There is something wrong in getting toggle status");
    }
  });
}

async function getPassportPicture(kycDb, user_name) {
  return new Promise(function (resolve, reject) {
    kycDb.query(
      `select * from ai_kyc_passport_service where user_name = "${user_name}"`,
      function (error, result, fields) {
        if (error) {
          reject(null);
          return;
        }
        resolve(result);
      }
    );
  });
}

async function getLicencePicture(kycDb, user_name) {
  return new Promise(function (resolve, reject) {
    kycDb.query(
      `select * from ai_kyc_driver_license_service where user_name = "${user_name}"`,
      function (error, result, fields) {
        if (error) {
          reject(null);
          return;
        }
        resolve(result);
      }
    );
  });
}

async function getPhotoIdPicture(kycDb, user_name) {
  return new Promise(function (resolve, reject) {
    kycDb.query(
      `select * from ai_kyc_photo_id where user_name = "${user_name}"`,
      function (error, result, fields) {
        if (error) {
          reject(null);
          return;
        }
        resolve(result);
      }
    );
  });
}

async function getSelfie(kycDb, user_name) {
  return new Promise(function (resolve, reject) {
    kycDb.query(
      `select * from ai_kyc_selfie_document where user_name = "${user_name}"`,
      function (error, result, fields) {
        if (error) {
          reject(null);
          return;
        }
        resolve(result);
      }
    );
  });
}

async function getUserFromLedgerExchange(db, email, phone) {
  return new Promise(function (resolve, reject) {


    db.query(
      `select * from exchange_registration_data where email = "${email}" or mobile_number = "${phone}" `,
      function (error, result, fields) {
        if (error) {
          console.log("error is", error);
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}


async function getPlatformEmail(db, mobile_number) {

  return new Promise(function (resolve, reject) {
    db.query(
      `select email,email_subject from email_recipients where email_category in ('Wallet_Registration') and status = 'ACTIVE' AND platform_source = 'NUCOIN'`,
      function (error, result, fields) {
        if (error) {
          console.log("error", error)
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}

async function getPlatformEmailCoinTransfer(db, mobile_number) {

  return new Promise(function (resolve, reject) {
    db.query(
      `select email,email_subject from email_recipients where email_category in ('Miner_Account_Registration') and status = 'ACTIVE' AND platform_source = 'NUCOIN'`,
      function (error, result, fields) {
        if (error) {
          console.log("error", error)
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}


export async function updateMinerStatus(db, username, date) {
  console.log("date", date)

  return new Promise(function (resolve, reject) {
    db.query(`UPDATE users SET miner_fees_received = '${1}',fees_received_date='${date}' WHERE user_name = '${username}' `, function (error, result, fields) {
      if (error) {
        console.log("Error is", error)
        reject(error)
        return
      }
      resolve(result)
    })
  })
}


export async function insertMessage(db, category, emailText) {


  return new Promise(function (resolve, reject) {
    db.query(`insert into customer_request_message (message_category, message_text, status) values ('${category}', '${emailText}', 'ACTIVE');
    `, function (error, result, fields) {
      if (error) {
        console.log("Error is", error)
        reject(error)
        return
      }
      resolve(result)
    })
  })
}



async function getEmailMessages(db, usedBy, category) {
  console.log("category", category, usedBy)
  return new Promise(function (resolve, reject) {


    db.query(
      `select * from email_message where used_by = "${usedBy}" AND message_category="${category}" `,
      function (error, result, fields) {
        console.log("result", result)
        if (error) {
          console.log("error is", error);
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}


async function getWalletMinerStatus(kycdb, address) {

  return new Promise(function (resolve, reject) {


    kycdb.query(
      `select * from platform_miner where account_id = "${address}"`,
      function (error, result, fields) {
        if (error) {
          console.log("error is", error);
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}



export async function storeReferralUser(db, referWallet, username, referralCode) {

  return new Promise(function (resolve, reject) {
    db.query(`insert into reference_user (reference_user, reference_code, reference_user_wallet) values ('${username}', '${referralCode}', '${referWallet}');
    `, function (error, result, fields) {
      if (error) {
        console.log("Error is", error)
        reject(error)
        return
      }
      resolve(result)
    })
  })
}


async function getReferralCode(db, referralCode) {
  //console.log("email", email);
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from reference_user where reference_code="${referralCode}"`,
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



export async function storeReferralTransaction(db, newUser, referralUserID) {

  return new Promise(function (resolve, reject) {
    db.query(`insert into referral_transaction (referral_user, reference_id) values ('${newUser}', '${referralUserID}');
    `, function (error, result, fields) {
      if (error) {
        console.log("Error is", error)
        reject(error)
        return
      }
      resolve(result)
    })
  })
}



async function checkWalletExist(db, walletAddress, username) {
  //console.log("email", email);
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from customer_wallet where account_id="${walletAddress}" AND user_name="${username}" `,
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

async function getReferralUser(db, username) {
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from reference_user where reference_user="${username}"`,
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

async function updateReferralWallet(db, wallet_address, username) {
  return new Promise(function (resolve, reject) {
    db.query(
        `update reference_user set reference_user_wallet = '${wallet_address}' where reference_user = '${username}'`,
        function (error, result) {
          if (error) {
            reject(error);
            return;
          }
          resolve(result);
        }
    );
  });
}





async function getPlatformEmailByCategory(db, category) {

  return new Promise(function (resolve, reject) {
    db.query(
      `select email,email_subject from email_recipients where email_category in ('${category}') and status = 'ACTIVE' AND platform_source = 'NUCOIN'`,
      function (error, result, fields) {
        if (error) {
          console.log("error", error)
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}

async function getReceipentMessageFromCategory(db, category) {
  console.log("category", category)

  return new Promise(function (resolve, reject) {
    db.query(
      `select * from email_message where message_category="${category}"`,
      function (error, result, fields) {

        if (error) {
          console.log("error", error)
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}


async function getReferralUserWallets(db, username) {
  //console.log("email", email);
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from referral_transaction as rt JOIN reference_user as ru where rt.reference_id = ru.id  AND rt.reward_status = '0' AND referral_user="${username}"`,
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



async function getReferralUserWalletFromReferenceCode(db, referenceCode) {
  //console.log("email", email);
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from reference_user where reference_code="${referenceCode}"`,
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




export async function updateReferralUserStatus(db, username, date) {
  console.log("date", date)

  return new Promise(function (resolve, reject) {
    db.query(`UPDATE referral_transaction  SET reward_status = '${1}' WHERE referral_user = '${username}' `, function (error, result, fields) {
      if (error) {
        console.log("Error is", error)
        reject(error)
        return
      }
      resolve(result)
    })
  })
}
