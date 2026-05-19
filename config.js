const moment = require('moment');
const dotenv = require("dotenv");
const path = require('path');
const environment = process.env.NODE_ENV || "production";

if(environment !== 'k8s') dotenv.config({ path: `${environment}.env` });

const isDevEnv = environment === "development";

const base_path = environment === 'k8s' ? process.cwd() :  path.resolve('home', 'upload').toString();


module.exports = {
  admin: "luay.mohsen@spectroblock.com",
  admin1: "hussfaraj@hotmail.com",
  admin2: "hamxayaxin@gmail.com",
  admins: ["luay.mohsen@spectroblock.com", "admin@nucoin.com.au"],
  //admins: ["fahadhali329@gmail.com", "fahadaziz307@yahoo.com"],
  adminTokenSecretKey: process.env.ADMIN_TOKEN_SECRET_KEY,
  otherAdminTokenSecretKey: process.env.OTHER_ADMIN_TOKEN_SECRET_KEY,
  otherAdminToken2SecretKey: process.env.OTHER_ADMIN_TOKEN_2_SECRET_KEY,
  adminPanelPasswordEncKey: process.env.ADMIN_PANEL_PWD_ENC_KEY,
  PORT: 8000,
  JWT_SECRET_KEY: "6dqw7dydyw7ewyuw",
  SESSION_EXPIRES_IN: "1d", // Session will expire after 1 day of creation
  mysqlHost: process.env.DB_HOST,
  otpExpireTime: 80,
  // customer db connection
  user: process.env.CUSTOMER_DB_USER,
  password: process.env.CUSTOMER_DB_PASSWORD,
  database: process.env.CUSTOMER_DB_DATABASE_NAME,
  backend_url: process.env.BACKEND_URL,
  //backend_url: "http://localhost:8000",
  //kyc db connection
  kycUser: process.env.KYC_DB_USER,
  kycPassword: process.env.KYC_DB_PASSWORD,
  kycDatabase: process.env.KYC_DB_DATABASE_NAME,
  //blockchain db connection
  blockchainUser: process.env.BLOCKCHAIN_DB_USER,
  blockchainDatabase: process.env.BLOCKCHAIN_DB_DATABASE_NAME,
  blockchainDatabasePassword: process.env.BLOCKCHAIN_DB_PASSWORD,
  // blockchain db back office user
  blockchainBackofficeUser: process.env.BLOCKCHAIN_DB_BACKOFFICE_DB_USER,
  blockchainBackofficeDatabase: process.env.BLOCKCHAIN_DB_BACKOFFICE_DB_DATABASE,
  blockchainBackofficePassword: process.env.BLOCKCHAIN_DB_BACKOFFICE_DB_PASSWORD,
  // Back office db connection
  backofficeUser: process.env.BACKOFFICE_DB_USER,
  backofficeDatabase: process.env.BACKOFFICE_DB_DATABASE_NAME,
  backofficePassword: process.env.BACKOFFICE_DB_PASSWORD,
  // Payment db connection
  paymentUser: process.env.PAYMENT_DB_USER,
  paymentDatabase: process.env.PAYMENT_DB_DATABASE_NAME,
  paymentPassword: process.env.PAYMENT_DB_PASSWORD,

  // services
  authService:process.env.AUTH_SERVICE,
  kycServices:process.env.KYC_SERVICE,
  pythonKycSerices:process.env.PYTHON_KYC_SERVICE,
  usiWalletService:process.env.USI_WALLET_SERVICE,
  walletService:process.env.WALLET_SERVICE,
  encryptedPin:process.env.CUSTOMER_CARD_PIN_ENC_KEY,


  MULTICOIN_DB_USER: process.env.MULTICOIN_DB_USER,
  MULTICOIN_DB_PASSWORD: process.env.MULTICOIN_DB_PASSWORD,
  MULTICOIN_DB_DATABASE_NAME: process.env.MULTICOIN_DB_DATABASE_NAME,

  mysqlPort: 3306,
  s3: {
    bucketName: process.env.S3_BUCKET_NAME,
    accessKeyId: process.env.S3_BUCKET_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_BUCKET_SECRET_ACCESS_KEY,
  },

  // Airdrop API key ring
  netUrl: process.env.NET_URL,

  urls: {
    userServicesApiUrl: process.env.USER_SERVICES_API_URL,
  },
  initialTokenRate: 0.5,
  documentPaths: {
    valid: {
      passportDir: path.resolve(base_path, 'kyc_valid_documents', 'passport_documents') + '/',
      driverLicenseDir: path.resolve(base_path, 'kyc_valid_documents', 'driver_license_documents') + '/',
      photoIdDir: path.resolve(base_path, 'kyc_valid_documents', 'photo_id_documents') + '/',
      selfieDir: path.resolve(base_path, 'kyc_valid_documents', 'selfie_documents') + '/',
      nonePhotoIdDir: path.resolve(base_path, 'kyc_valid_documents', 'none_photo_id_documents') + '/',
      //wrong documents paths
      wrongPassportDir: path.resolve(base_path, 'kyc_valid_documents', 'passport_documents', 'wrong_documents') + '/',
      wrongDriverLicenseDir: path.resolve(base_path, 'kyc_valid_documents', 'driver_license_documents', 'wrong_documents') + '/',
      wrongPhotoIdDir: path.resolve(base_path, 'kyc_valid_documents', 'photo_id_documents', 'wrong_documents') + '/',
      wrongSelfieDir: path.resolve(base_path, 'kyc_valid_documents', 'selfie_documents', 'wrong_documents') + '/',
      wrongNonePhotoIdDir: path.resolve(base_path, 'kyc_valid_documents', 'none_photo_id_documents', 'wrong_documents') + '/',
    },

    invalid: {
      passportDir: path.resolve(base_path, 'kyc_invalid_documents', 'passport_documents') + '/',
      driverLicenseDir: path.resolve(base_path, 'kyc_invalid_documents', 'driver_license_documents') + '/',
      photoIdDir: path.resolve(base_path, 'kyc_invalid_documents', 'photo_id_documents') + '/',
      selfieDir: path.resolve(base_path, 'kyc_invalid_documents', 'selfie_documents') + '/',
      nonePhotoIdDir: path.resolve(base_path, 'kyc_invalid_documents', 'none_photo_id_documents') + '/'
    },
  },

  message: {
    twillioAccountSid: process.env.TWILIO_ACCOUNT_SID,
    twillioAuthToken: process.env.TWILIO_AUTH_TOKEN,
    twillioPhoneNumber: process.env.TWILIO_PHONE_NUMBER,
  },

  defaultDir: path.resolve(base_path, 'default') + '/',
  tempDocumentsDir: path.resolve(base_path, 'temp_documents') + '/',
  otp: {
    // service: 'aws',
    // user: 'AKIAYBE3ZIVGTHUK546A',
    // pass: 'BCJ95BvV33Dmvcmiy+CLWIurWvfqacd1voXBlAgbfn0/',
    port: 587,
    // port: 465,
    user: "welcome@nucoin.com.au",
    pass: process.env.WEL_NUC_SMTP_PWD,
    subject: "Account Activation - NuCoin",
    // host: 'email-smtp.ap-southeast-2.amazonaws.com',
    // host: "cp-wc63.per01.ds.network",
    host: "SMTP.office365.com",

    loginSubject: "User Login ",
    signupSubject: "New User SignUp ",
    forgotSubject: "Forgot Password  ",
    forgetUsernameSubject: "Forgot Username - ",
    passwordChangedSubject: "Password Changed - ",
    resendOtpSubject: "Resend Otp ",

    eoiSubject: "Expression Of Interest - ",
    contactUsSubject: "Contact Us Request - ",
    investmentSuccessSubject: "Investment Successfull - ",
    registerWallet: "Wallet Registration Request",
    walletRegistration: 'Customer Wallet Registration',
    userRegistration: 'Wallet Registration',

    transferCoinsFailEmailSubject: 'Coins Transfer Failed',

    senderAddress: '"Confirm Email" <NuCoin Team>',
    transferCoin: "Coin Received - ",
    receiveCoin: "Coin Received ",
    ReferralCode: "Referral Code ",
    ReferralAmountReceived: "Referral Amount Received ",
    mailgun_api_key: process.env.MAILGUN_API_KEY,
    mailgun_domian: process.env.MAILGUN_API_DOMAIN,



    template: {
      emailLoginHtml: (token) => {
        return `<b>To complete the account login process, visit the following link:  </b> <a href="http://localhost:3000/api/login"> Login Account </a> and paste this ${token} in the form`;
      },
      emailSignupHtml: (token) => {
        return `<b>To complete the${isDevEnv ? " Test" : ""
          } account registration process, visit the following link:  </b> <a href=${process.env.FRONT_END_APP_BASE_URL
          }/verify/${token}>Verification Link</a>`;
      },
      emailForgotHtml: (token) => {
        return `<b>To complete the forgot password process, visit the following link:  </b> <a href=${process.env.FRONT_END_APP_BASE_URL}/verifyforgot/${token}> Change Password </a> <br><br>
                <b> Your otp code : ${token} </b> <br> <br>

                Regards, <br> <br>
Nucoin Admin Team
                `;
      },

      emailForgotHtmlOtp: (token, username) => {
        return `For the completion of reset password process Your otp token is<b>: ${token}
                 <br>

                Regards, <br> <br>

                Nucoin Admin Team
                `;
      },

      emailForgotHtmlOtpResend: (token) => {
        return `Your otp verification number of nucoin is:<b>${token}</b> please put this number to given box to complete the process.Thanks
                <br> <br><br>

                Regards, <br> <br>

                Nucoin Admin Team
                `;
      },
      resendOtp: (token) => {
        return `
        Your new otp verification number for nucoin is : ${token}.Please put this number to given box to complete the process.Thanks!
        <br> <br><br>
        Regards, <br> <br>

        Nucoin Admin Team
        ;`;
      },

      emailForgotPassword: (token) => {
        return `
        For the completion of reset password prcoess your otp token is : ${token}.
        <br> <br><br>
        Regards, <br> <br>

        Nucoin Admin Team
        ;`;
      },
      emailForgotUsername: (username) => {
        return `Your username is<b>: ${username} </b>
                 <br>

                Regards, <br> <br>

                Nucoin Admin Team
                `;
      },

      emailUpdatePasswordHtml: () => {
        return `Your password has recently changed, if this activity is malicious so please change your password again by clicking forgot password.<br><br>

                Regards, <br> <br>

                Nucoin Admin Team
                `;
      },
      emailForInvestor: (name, txn) => {
        return `<b>Hi ${name}, </b> <br>
                    Thank for registering your expression of interest to purchase Nucoin Pre Sale Tokens. <br>
                    Nucoin Admin team will contact as soon as possible. <br>
                   <b> Your Unique EOI code is : ${txn} </b> <br>
                    Regards <br> <br>

                    Nucoin Admin Team`;
      },
      emailForAdmin: (name, txn, number) => {
        return `
                Hi, please get in touch with me regarding my interest in purchasing Pre Sale Tokens, thank you. <br> <br>

                Name: ${name} <br>
                Mobile: ${number} <br>
                Unique EOI code: ${txn} <br>
                Regards, <br> <br>

                Auto Generated Email`;
      },
      emailForAdminContact: (name, email, number, message) => {
        return `
                Hi, please get in touch with me regarding my interest in becoming a miner, using contact us page, thank you <br> <br>

                Name: ${name} <br>
                Mobile: ${number} <br>
                Email: ${email} <br>
                Message: ${message} <br><br>
                Regards, <br> <br>

                Auto Generated Email`;
      },
      emailLoginOtp: (token) => {
        return `To complete the account login process, Your otp code is:<b>${token}</b>  `;
      },
      emailSignupOtp: (token) => {
        return `
        Your otp verification number for nucoin is : ${token}.Please put this number to given box to complete the process.Thanks!
        <br> <br><br>
        Regards, <br> <br>

        Nucoin Admin Team
        ;`;
      },
      emailForgotHtmlUsername: (token, username) => {
        return `Your username is<b>: ${username} </b>
                 <br>

                Regards, <br> <br>

                Nucoin Admin Team
                `;
      },
      emailForCoinsTransferFailed: (coins, username) => {
        return `
          Hi, Transfer of ${coins} coin(s) failed while sending to user with username: ${username} 
          at ${moment().toISOString()}.\n
          Please transfer coins manually first & then contact customer for guidance.  
        `
      },
      emailForMinerRegistration: (
        first_name,
        last_name,
        mobile_number,
        email,
        username,
        wallet_name,
        wallet_address,
        wallet_balance,
        purpose,
        emailLink
      ) => {

        return `  First Name is: <b>${first_name}</b><br>
                  Last Name is: <b>${last_name}</b><br>
                  Mobile Number is: <b>${mobile_number}</b><br>
                  Email is: <b>${email}</b><br>
                  Username is: <b>${username}</b><br>
                  Wallet Name is: <b>${wallet_name}</b><br>
                  Wallet Address is: <b>${wallet_address}</b><br>
                  Wallet Balance is: <b>${wallet_balance}</b><br>
                  Email Purpose is: <b>${purpose}</b><br>
                ${emailLink}
                 <br><br><br>

                Regards, <br> <br>

                Nucoin Admin Team
                `;
      },
      emailForgotHtmlUsername: (token, username) => {
        return `Your username is<b>: ${username} </b>
                 <br>

                Regards, <br> <br>

                Nucoin Admin Team
                `;
      },

      emailForMinerRegistrationSuccessToUser: (
        first_name,
        last_name,
        mobile_number,
        username,
        wallet_address,
        wallet_balance

      ) => {

        return `
        Hi, welcome to Nucoin , according to the below details, this email now confirms that you can proceed to register your wallet to become a miner, thank you.<br><br>


                 First Name is: <b>${first_name}</b><br>
                  Last Name is: <b>${last_name}</b><br>
                  Mobile Number is: <b>${mobile_number}</b><br>
                  Username is: <b>${username}</b><br>
                  Wallet Address is: <b>${wallet_address}</b><br>
                  Wallet Balance is: <b>${wallet_balance}</b><br>
                  Miner Fees Status: <b>Fees Received</b>
                 <br><br><br>

                Regards, <br> <br>

                Nucoin Admin Team
                `;
      },


      emailForMinerRegistrationSuccessToAdmin: (
        first_name,
        last_name,
        mobile_number,
        username,
        wallet_address,
        wallet_balance,
        email

      ) => {

        return `
      
First Name is: <b>${first_name}</b><br>
                  Last Name is: <b>${last_name}</b><br>
                  Mobile Number is: <b>${mobile_number}</b><br>
                  Email is: <b>${email}</b><br>
                  Username is: <b>${username}</b><br>
                  Wallet Address is: <b>${wallet_address}</b><br>
                  Wallet Balance is: <b>${wallet_balance}</b><br>
                  Miner Fees Status: <b>Fees Received</b>
                 <br><br><br>

                Regards, <br> <br>

                Nucoin Admin Team
                `;
      },

      coinRecieved: (first_name, last_name, mobile_number, username, wallet_address, walletPreviousBalance, walletNewBalcne, message) => {

        return `
      
        First Name is: <b>${first_name}</b><br>
                          Last Name is: <b>${last_name}</b><br>
                          Mobile Number is: <b>${mobile_number}</b><br>
                         
                          Username is: <b>${username}</b><br>
                          Wallet Address is: <b>${wallet_address}</b><br>
                          Wallet Previous Balance is: <b>${walletPreviousBalance}</b><br>
                          Wallet new Balance is: <b>${walletNewBalcne}</b><br>
                          Message: <b>${message}</b>
                         <br><br><br>
        
                        Regards, <br> <br>
        
                        Nucoin Admin Team
                        `;
      },

      coinTransfer: (token, wallet) => {
        return `
        You transfer an : ${token} Coin to wallet: ${wallet}
        <br> <br><br>
        Regards, <br> <br>

        Nucoin Admin Team
        ;`;
      },

      referalCodeTemplate: (token, message) => {
        return `
        Your referral code is : <b>${token}</b>.${message}!
        <br> <br><br>
        Regards, <br> <br>

        Nucoin Admin Team
        ;`;
      },

      referalCodeTemplateAdmin: (user) => {
        return `
      Referral code successfully generated and shared to the user : <b>${user}</b>.!
        <br> <br><br>
        Regards, <br> <br>

        Nucoin Admin Team
        ;`;
      },

      referralRecieved: (first_name, last_name, mobile_number, username, wallet_address, walletPreviousBalance, walletNewBalcne, message, referralUser, amount, email) => {

        return `
      
        First Name is: <b>${first_name}</b><br>
                          Last Name is: <b>${last_name}</b><br>
                          Mobile Number is: <b>${mobile_number}</b><br>
                          Email: <b>${email}</b><br>
                          Username is: <b>${username}</b><br>
                          Wallet Address is: <b>${wallet_address}</b><br>
                          Referral Commission Coins: <b>${amount}</b><br>
                          Wallet Previous Balance is: <b>${walletPreviousBalance}</b><br>
                          Wallet new Balance is: <b>${walletNewBalcne}</b><br>
                          Referral User: <b>${referralUser}</b><br>
                          Message: <b>${message}</b></br>



                         <br><br><br>
        
                        Regards, <br> <br>
        
                        Nucoin Admin Team
                        `;
      },


      emailForInvestorEoiVerfication: (
        name,
        txn,
        tokenAmount,
        investmentAmount
      ) => {
        return `<b>Hi ${name}, </b> <br>
                    Thanks for registering your expression of interest to purchase Nucoin Pre Sale Tokens. <br>
                    Your investment is successfully arrived and updated into the platform. <br>
                    Transaction Details are given below: <br>
                   <b> Your Unique EOI code was : ${txn} </b> <br>
                   <b> Investment Amount was : $ ${investmentAmount}  </b> <br>
                    <b> Coins Allocated for you : ${tokenAmount} NUC </b> <br><br>
                    Regards <br> <br>

                    Nucoin Admin Team`;
      },
    },
  },
};
