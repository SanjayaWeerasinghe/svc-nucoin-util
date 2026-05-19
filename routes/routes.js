const jwt = require("jsonwebtoken");
var express = require("express");
var router = express.Router();
var bodyParser = require("body-parser");
var signup = require("../controllers/signup");
const email = require('../controllers/email');
var userWallet = require("../controllers/user_wallet");
var login = require("../controllers/login");
var profile = require("../controllers/profile");
var contactUs = require("../controllers/contactUs");
var investorInterest = require("../controllers/investorInterest");
var forgot = require("../controllers/forgot");
var fileUpload = require("../controllers/upload");
const kyc = require("../controllers/kyc");
var s3bucketFileUpload = require("../controllers/s3bucket");
var config = require("../config");
const verifyAdmin = require("../utils/verifyAdminToken");
const ocr = require("../controllers/ocr");
const multer = require("../utils/multer");
const polkadot = require("../controllers/polkdadot");
const toggle = require("../controllers/toggle");
const admin = require('../controllers/admin');
const accountDetails = require('../controllers/becomeAMiner');
const shopPaymentsDetails = require('../controllers/shopPayments/shopPayments');
var db = require("../utils/connection");
var kycdb = require("../utils/kycdbconnection");
var blockchaindb = require("../utils/blockchaindbconnection");
const blockchain_db_back_office_user = require('../utils/blockchain_db_back_office_user')
const backoffice_bd = require('../utils/backoffice_db_connection');
const payment_db = require('../utils/payment_db_connection');
// const multiCoinDb  = require ("../utils/multicoin-db-connection")
var usermodule = require("../controllers/user");

const {
  updateExchangeLedgerValidation,
} = require("../validations/exchangeLedger");
const { validateRequest } = require("../middlewares/validate-request");
const { validatedRequest } = require("../middlewares/validated-request");


///Controller
var auth = require("../controllers/auth");
var userKyc = require("../controllers/user_kyc");
var wallet = require("../controllers/wallet");
var miner = require("../controllers/miner");
const {
  registerUserValidation,
  loginUserValidation,
  otpVerificationValidation,
  resendOtpValidation,
  forgetPasswordValidation,
  updatePasswordValidation
} = require("../validations/authValidations");

const {
  getKycValidation, storeCustomerAddressValidation
} = require("../validations/kycValidations");
const {
  storeWalletValidation,
  resetWalletPasswordValidation,
  walletAddressValidation,
  signatureValidation,
  privateKeyValidation

} = require("../validations/walletValidations");

const { getkMinerCategoryValidation, getEmailMessagesForMinerRegistrationValidations, sendEmailForMinerRegistrationValidations, updateMintSessionValidationValidations } = require("../validations/minerValidations");

const decryption = require('../middlewares/decryption');



router.use(bodyParser.json());
router.use(
  bodyParser.urlencoded({
    extended: true,
  })
);



//  ==================================== KYC Route ======================================
router.get("/v1/kyc/get-kyc-status", ensureWebToken, //getKycValidation(), validateRequest,
  userKyc.getKycStatus.bind(this, kycdb));

router.get("/v1/kyc/get-user-detail-for-kyc", ensureWebToken, //getKycValidation(), validateRequest,
  userKyc.getUserDetail.bind(this, db));

router.get("/v1/kyc/get-user-address-detail-for-kyc", ensureWebToken, //getKycValidation(), validateRequest,
  userKyc.getUserAddressDetail.bind(this, db));

router.post("/v1/kyc/store-customer-address-detail", ensureWebToken, storeCustomerAddressValidation(), validateRequest, //getKycValidation(), validateRequest,
  userKyc.storeCustomerAddress.bind(this, db));

//  ==================================== KYC Routes End =================================

//  ==================================== WALLET Route ======================================

router.get(
  "/v1/wallet/get-user-wallet-details",
  ensureWebToken,
  wallet.getUserWalletDetails.bind(this, blockchaindb)
);


router.get("/v1/wallet/check-customer-wallet", ensureWebToken, wallet.checkUserWallte.bind(this, blockchaindb));

router.post(
  "/v1/wallet/store-customer-wallet",
  ensureWebToken,
  storeWalletValidation(),
  validateRequest,
  wallet.storeCustomerWallet.bind(this, blockchaindb)
);

router.post(
  "/v1/wallet/update-customer-wallet-password",
  ensureWebToken,
  resetWalletPasswordValidation(),
  validateRequest,

  wallet.updateCustomerWalletPassword.bind(this, blockchaindb)
);

router.post(
  '/nominate-wallet',
  ensureWebToken,
  wallet.storeAirdropNominatedWallet.bind(this, blockchaindb, db)
);


router.post(
  "/v1/wallet/validate-address",
  ensureWebToken,
  decryption,
  walletAddressValidation(),
  validateRequest,
  wallet.validateAddress.bind(this)
);
router.post(
  "/v1/wallet/generateSignature",
  ensureWebToken,
  decryption,
  signatureValidation(),
  validateRequest,
  wallet.generateSignature.bind(this)
);

router.post(
  "/v1/wallet/get_wallet_address",
  ensureWebToken,
  decryption,
  privateKeyValidation(),
  validateRequest,
  wallet.getWalletAddress.bind(this)
);


router.get("/v1/account/details", accountDetails.getAccountDetails.bind(this, blockchaindb));

router.get("/v1/bank/details", accountDetails.getBankDetails.bind(this, blockchaindb));

router.get("/v1/payment/user/profile/:username", shopPaymentsDetails.getUserProfile.bind(this, blockchaindb, db));
router.get("/v1/payment/user/profile/image/:username", shopPaymentsDetails.getUserProfilePicture.bind(this, blockchaindb));

router.get("/v1/payment/items", shopPaymentsDetails.getProductItems.bind(this, blockchaindb));

router.post("/v1/payment/checkout", ensureWebToken, shopPaymentsDetails.checkoutPayment.bind(this, blockchaindb));

//  ==================================== WALLET Routes End =================================

//  ==================================== Miner Route ======================================
router.get("/v1/miner/get-miner-category", ensureWebToken, getkMinerCategoryValidation(), validateRequest, miner.getMinerCategory.bind(this, blockchaindb))
router.get("/v1/miner/get-user-to-check-miner-fees-status", ensureWebToken, miner.getUserToCheckMinerFeesStatus.bind(this, db));
router.get("/v1/miner/get-email-messages-for-miner-registration", ensureWebToken, getEmailMessagesForMinerRegistrationValidations(), validateRequest, miner.getEmailMessagesForMinerRegistration.bind(this, db));
router.post("/v1/miner/send-email-for-miner-registration", ensureWebToken, sendEmailForMinerRegistrationValidations(), validateRequest, miner.sendEmailForMinerRegistration.bind(this, db));
router.post(
  "/v1/miner/update-mint-session",
  ensureWebToken,
  updateMintSessionValidationValidations(),
  validateRequest,
  miner.updateMintSession.bind(this, blockchaindb)
);

router.post(
  "/v1/miner/book-miner-slot-v1",
  ensureWebToken,
  miner.bookMinerSlotV1.bind(this, db, blockchaindb)
);

router.post(
  "/v1/miner/rollback-miner-slot",
  ensureWebToken,
  miner.rollbackMinerSlot.bind(this, db, blockchaindb)
);







//  ==================================== Miner Route End =================================


//====================================== Admin =================================================

router.get("/v1/admin/update_registration/:token", miner.updateMinerRegistrationStatus.bind(this, db))

//======================================Admin End ==============================================

router.post("/register", signup.register.bind(this, db, kycdb));
router.post("/login", login.login.bind(this, db, kycdb));

router.post("/verifiedOtp", login.optVerificationLogin.bind(this, db, kycdb));

router.get("/verify/:token", signup.verifyToken.bind(this, db));
router.post("/verify-otp-token", signup.verifyOtpToken.bind(this, db));
router.post("/resend-otp-token", signup.resendOtpToken.bind(this, db));
router.post(
  "/resend-otp-token-login",
  signup.resendOtpTokenOnLogin.bind(this, db)
);
router.post("/resend-otp-token-both", signup.resendOtpTokenOnBoth.bind(this, db));

router.get("/userDetail", ensureWebToken, login.user.bind(this, db));
router.get("/user", ensureWebToken, login.userMiner.bind(this, db));
router.post("/sendWalletEmail", signup.sendWalletEmail.bind(this, db))
router.post("/sendReferralEmail", signup.sendReferralEail.bind(this, db))
router.post('/transfer-coins-fail-email', email.sendFailedToTransferCoinsEmail.bind(this))

// Endpoint for logging in admin panel user
router.post(
  '/admin/login',
  decryption,
  admin.loginAdminPanelUser.bind(this, backoffice_bd)
)

// Endpoint for updating user from admin panel
router.post(
  "/admin/user",
  verifyAdmin,
  usermodule.updateUserFromAdminPanel.bind(this, db)
);

// Endpoint for updating a any column customer db on base of user name
router.post(
  '/admin/update/column',
  verifyAdmin,
  admin.bulkUpdateColumnByUsername.bind(this, blockchain_db_back_office_user),
)

// endpoint for getting user data for user info panel
router.post(
  "/admin/user/info",
  verifyAdmin,
  login.useradmin.bind(this, db, blockchaindb, blockchain_db_back_office_user)
);

// endpoint for getting user data for kyc panel
router.get(
  "/admin/user/:username",
  verifyAdmin,
  login.userForKycPanel.bind(this, db, blockchaindb)
);

// endpoint for getting user for admin panel using email
router.get(
  "/admin/user/info/:email",
  verifyAdmin,
  login.userForAdminPanelUsingEmail.bind(this, db)
);

// Endpoint for getting users data for customer info panel (with wildcards)
router.post(
  "/admin/users/search",
  verifyAdmin,
  usermodule.searchUsersWithWildcards.bind(this, blockchain_db_back_office_user)
);

// Endpoint for getting multiple users by email id
router.post(
  '/admin/users/email',
  verifyAdmin,
  usermodule.getMultipleUsersByEmail.bind(this, db),
)

// Endpoint for getting end of day reward processing info
router.post(
  '/admin/eod-reward-processing',
  verifyAdmin,
  userWallet.getEODRewardProcessingInfo.bind(this, blockchain_db_back_office_user)
);
// Endpoint for adding end of day reward processing compensatory record
router.post(
  '/admin/eod-reward-compensation',
  verifyAdmin,
  userWallet.addEODMissingRewardInfo.bind(this, blockchain_db_back_office_user)
)

// Endpoint for getting info of current backoffice employee
router.get(
  '/admin/backoffice-employee/:token/user/:username',
  verifyAdmin,
  admin.getCurrentBackofficeEmployeeInfo.bind(this, backoffice_bd)
)

// Endpoint for storing employee activity on backoffice
router.post(
  '/admin/log/activity',
  admin.logEmployeeBackofficeActivity.bind(this, backoffice_bd)
)

// Endpoint for storing ledger x update activity
router.post(
  '/admin/ledger-x/update',
  verifyAdmin,
  admin.logLedgerXUpdateActivity.bind(this, backoffice_bd),
)

router.post("/forgot", forgot.forgotPassword.bind(this, db));
router.post(
  "/forgot-password-phone-auth",
  forgot.forgotPasswordOnPhone.bind(this, db)
);

router.get("/forgot-verification/:token", forgot.verifyToken.bind(this, db));
router.post("/updatePassword", forgot.updatePassword.bind(this, db));
router.post("/update-password-and-verify-otp", forgot.updatePasswordAndVerifyOtp.bind(this, db));
router.post(
  "/updateUser",
  ensureWebToken,
  usermodule.updateUser.bind(this, db)
);

router.post("/purchase", ensureWebToken, profile.purchaseToken.bind(this, db));
router.get(
  "/tokens",
  ensureWebToken,
  profile.getTotalTokensCount.bind(this, db)
);
router.get("/investmentCount", profile.getTotalInvestmentCount.bind(this, db));

router.post(
  "/eoiPurchase",
  ensureWebToken,
  investorInterest.register.bind(this, db)
);
router.get("/getEoi", investorInterest.getUniqueEoiCode.bind(this, db));
router.post(
  "/updatePurchase",
  ensureWebToken,
  investorInterest.updateValuesByAdmins.bind(this, db)
);
router.get(
  "/investmentCountPresale",
  investorInterest.getTotalInvestmentCount.bind(this, db)
);

router.post("/contactUs", contactUs.contactUs.bind(this, db));
router.get(
  "/admin/contact-us/:start_date?/:end_date?",
  verifyAdmin,
  contactUs.contactUsCSV.bind(this, db)
);

//kyc document storage api route
router.post("/upload", fileUpload.upload.bind(this, kycdb));
router.post(
  "/upload-with-encryption",
  fileUpload.uploadWithEncryption.bind(this, kycdb)
);
router.post("/decrypt-file", fileUpload.decryptFile.bind(this, kycdb));

//s3 bucket file upload
router.post(
  "/s3-upload-with-encryption",
  s3bucketFileUpload.s3UploadWithEncryption.bind(this, kycdb)
);
router.post(
  "/s3-decrypt-file",
  s3bucketFileUpload.s3DecryptFile.bind(this, kycdb)
);
// Download s3 file stream
router.get(
  "/s3-download/:filePath",
  verifyAdmin,
  s3bucketFileUpload.downloadS3File.bind(this)
);

router.post(
  "/check-kyc-progress",
  ensureWebToken,
  fileUpload.checkKycProgress.bind(this, kycdb)
);

//store user address data
router.post(
  "/admin/upsert-customer-address",
  verifyAdmin,
  signup.upsertCustomerAddress.bind(this, db)
);

router.post(
  "/store-customer-address",
  ensureWebToken,
  signup.storeCustomerAddress.bind(this, db)
);
//get user address
router.post(
  "/get-customer-address",
  ensureWebToken,
  signup.getCustomerAddress.bind(this, db)
);
router.post(
  "/admin/get-customer-address",
  verifyAdmin,
  signup.getCustomerAddress.bind(this, db)
);

// Endpoint for getting customer address for multiple users
router.post(
  "/admin/get-customer-address/info",
  verifyAdmin,
  admin.getCustomerAddressForUserInfoPanel.bind(this, db)
);

//store customer wallet
router.post(
  "/store-customer-wallet",
  ensureWebToken,
  signup.storeCustomerWallet.bind(this, blockchaindb)
);
router.post(
  "/get-user-wallet-details",
  ensureWebToken,
  userWallet.getUserWalletDetails.bind(this, blockchaindb)
);
router.post(
  "/add-mintable-wallet",
  ensureWebToken,
  userWallet.addMintableWallet.bind(this, blockchaindb)
);
router.post(
  "/check-customer-wallet",
  ensureWebToken,
  userWallet.checkUserWallte.bind(this, blockchaindb)
);
router.post(
  "/platform-miner-register",
  userWallet.platform_miner_register.bind(this, blockchaindb)
);
router.get(
  "/wallet/balance/:address",
  ensureWebToken,
  userWallet.getUserWalletDetailsByWalletAddress.bind(this, blockchaindb)
);
// Endpoint for getting wallets info by username
router.get(
  "/wallets/:username",
  ensureWebToken,
  userWallet.getUserWalletsDetailsByUsername.bind(this, blockchaindb)
);

// Endpoint for getting manually creating wallets
router.get(
  '/admin/manual-wallets',
  verifyAdmin,
  admin.getManuallyCreatedWallets.bind(this, blockchain_db_back_office_user),
);


// router.get(
//   '/admin/multcoin/businessList',
//   verifyAdmin,
//   admin.getBusinessList.bind(this,multiCoinDb),
// );



// Endpoint for storing manually creating wallets
router.post(
  '/admin/post/manual-wallets',
  verifyAdmin,
  admin.storeManuallyCreatedWallets.bind(this, blockchain_db_back_office_user),
);

// Endpoint for assigned manually created wallet to a user
router.post(
  '/admin/assign/manual-wallet',
  verifyAdmin,
  admin.assignManualWalletToUser.bind(this, db, blockchaindb),
)

// Same endpoint as above but for admin panel as we want different middleware on it
router.get(
  "/admin/wallets/:username",
  verifyAdmin,
  userWallet.getUserWalletsDetailsByUsernameForAdmin.bind(this, blockchaindb)
);

// Endpoint for getting wallets of a user
router.get(
  "/admin/user/wallets/:username",
  verifyAdmin,
  userWallet.getUserWalletsByUsernameForTransfer.bind(this, blockchaindb)
);

// Endpoint for transferring wallets from one user to other
router.put(
  '/admin/wallets',
  verifyAdmin,
  userWallet.transferWallet.bind(this, blockchaindb)

)

// Endpoint for getting username by wallet address
router.get(
  "/admin/wallets-info/:wallet_address",
  verifyAdmin,
  userWallet.getUsernameByWalletAddress.bind(this, blockchaindb)
);

// Endpoint for getting platform miners info
router.post(
  '/admin/get-platform-miner-info',
  verifyAdmin,
  userWallet.getPlatformMinersInfo.bind(this, blockchaindb)
);

// Endpoint for getting platform miner booking info
router.post(
  '/admin/get-platform-miner-booking-info',
  verifyAdmin,
  userWallet.getPlatformMinerBookingInfo.bind(this, blockchain_db_back_office_user)
);

router.post(
  "/check-user-wallet-password",
  ensureWebToken,
  userWallet.checkUserWalletPassword.bind(this, blockchaindb)
);
router.post(
  "/check-user-wallet-address",
  ensureWebToken,
  userWallet.checkUserWalletAddress.bind(this, blockchaindb)
);

router.post(
  "/update-mint-session",
  ensureWebToken,
  userWallet.updateMintSession.bind(this, blockchaindb)
);

router.post(
  "/get-kyc-status",
  ensureWebToken,
  signup.getKycStatus.bind(this, kycdb)
);
// Admin route for getting kyc status
router.post(
  "/admin/get-kyc-status",
  verifyAdmin,
  signup.getKycStatus.bind(this, kycdb)
);
// Mark KYC as complete manually
router.post(
  "/admin/complete-kyc",
  verifyAdmin,
  kyc.manuallyCompleteKYC.bind(this, kycdb)
);
// Get kyc progress with images
router.get(
  "/kyc-progress-with-images/:username",
  verifyAdmin,
  kyc.getKycProgressWithImages.bind(this, db, kycdb)
);
// Get invalid kyc docs of a user
router.get(
  "/admin/kyc-invalid-docs/:username",
  verifyAdmin,
  kyc.getInvalidKYCDocs.bind(this, kycdb)
);
// Add uploaded document path in respective table
router.post(
  "/admin/save-valid-passport",
  verifyAdmin,
  kyc.saveValidPassport.bind(this, kycdb)
);
router.post(
  "/admin/save-valid-license",
  verifyAdmin,
  kyc.saveValidLicense.bind(this, kycdb)
);
router.post(
  "/admin/save-valid-photo-id",
  verifyAdmin,
  kyc.saveValidPhotoId.bind(this, kycdb)
);
router.post(
  "/admin/save-valid-selfie",
  verifyAdmin,
  kyc.saveValidSelfie.bind(this, kycdb)
);

// OCR
router.post(
  "/admin/ocr/get-text",
  multer.uploadFile.single("file"),
  ocr.detectText.bind(this)
);

//book miner slot
router.post(
  "/book-miner-slot",
  ensureWebToken,
  usermodule.bookMinerSlot.bind(this, db, blockchaindb)
);
router.post(
  "/book-miner-slot-v1",
  ensureWebToken,
  usermodule.bookMinerSlotV1.bind(this, db, blockchaindb)
);
router.post(
  "/rollback-miner-slot",
  ensureWebToken,
  usermodule.rollbackMinerSlot.bind(this, db, blockchaindb)
);

//update user wallet password
router.post(
  "/update-customer-wallet-password",
  ensureWebToken,
  userWallet.updateCustomerWalletPassword.bind(this, blockchaindb)
);

// Update user's miner fees status
router.post(
  "/miner_fees_received",
  verifyAdmin,
  usermodule.updateMinerFeesStatus.bind(this, db)
);

// Get user's miner fees status
router.get(
  "/miner_fees_status/:user_name",
  verifyAdmin,
  usermodule.getMinerFeesStatus.bind(this, db)
);

// Polkadot APIs
router.post(
  "/generate-signature",
  ensureWebToken,
  polkadot.generateSignature.bind(this)
);
router.post(
  "/generate-wallet-address",
  ensureWebToken,
  polkadot.generateWalletAddress.bind(this)
);

// Endpoint for generating wallet address for admin
router.post(
  "/admin/generate-wallet-address",
  verifyAdmin,
  polkadot.generateWalletAddress.bind(this)
);

// Toggle Routes
router.get(
  "/available-toggles",
  verifyAdmin,
  toggle.getAvailableToggles.bind(this, kycdb)
);
router.get(
  "/available-countries",
  verifyAdmin,
  toggle.getAvailableCountriesList.bind(this, db)
);
router.post(
  "/toggle/user",
  verifyAdmin,
  toggle.updateUserToggle.bind(this, db)
);

// Endpoint for updating ALL users toggle
router.post(
  "/toggle/all/users",
  verifyAdmin,
  toggle.updateAllUsersToggle.bind(this, db)
);

router.post(
  "/toggle/platform",
  verifyAdmin,
  toggle.updatePlatformToggle.bind(this, kycdb)
);
router.post(
  "/toggle/country",
  verifyAdmin,
  toggle.updateCountryToggle.bind(this, db)
);

// Endpoint for updating ALL countries toggle
router.post(
  "/toggle/all/countries",
  verifyAdmin,
  toggle.updateAllCountriesToggle.bind(this, db)
);

router.post(
  "/send_miner_registration_email",
  signup.sendMinerRegistrationEmail.bind(this, db)
);

router.post(
  "/update_miner",
  signup.updateMiner.bind(this, db)
);



//
router.post(
  "/update_exchange_ledger",

  ensureWebToken,
  //updateExchangeLedgerValidation(),
  //validateRequest,
  usermodule.updateExchangeLedger.bind(this, db)
);

// router.get(
//     "/generate_token",
//     usermodule.generateToken.bind(this)
//   );
router.post("/generate_jwt_Token", usermodule.generateToken.bind(this, db));
router.post('/admin/generate_jwt_Token', decryption, usermodule.generateToken.bind(this, db));
router.get("/get_email_messaged", signup.getEmailMessage.bind(this, db));

// get toggle status
router.get(
  "/check_toggle_status",
  updateExchangeLedgerValidation(),
  validatedRequest,
  usermodule.checkToggleStatus.bind(this, kycdb, db)
);

router.post(
  "/verify-otp-token-forget",
  signup.verifyOtpTokenForgetPassword.bind(this, db)
);
router.post(
  "/verify-otp-and-login",
  login.verifyOtpAndLogin.bind(this, db, kycdb)
);

router.get("/read_image", signup.readImage.bind(this));

router.post(
  "/check_user_register_on_exchange_ledger",
  ensureWebToken,
  signup.checkUserExistOnExchange.bind(this, db)
);

router.post("/send-otp-token-mobile", signup.sendOtpTokenToMobile.bind(this, db));

router.post("/loginNft", ensureWebToken, login.loginNft.bind(this, db, kycdb));
router.get("/update_registration/:token", signup.updateMinerRegistrationStatus.bind(this, db))
router.get("/check-miner-category", signup.checkMinerCategory.bind(this, db, blockchaindb))
router.get("/generate_referral", verifyAdmin, signup.generateReferral.bind(this, db, blockchaindb));
router.get("/get_referral_code", signup.getUserReferralCode.bind(this, db, blockchaindb));
router.get("/get_referral_wallet", signup.getUserReferralWallet.bind(this, db, blockchaindb));
router.get("/get_referral_wallet_by_reference_code", signup.getReferralWalletByReferenceCode.bind(this, db, blockchaindb));
router.post("/updateReferral", signup.updateReferral.bind(this, db, blockchaindb));
// New endpoints for referral code
router.get('/referral_code/:username', signup.getUserReferralCodeV2.bind(this, db, blockchaindb));
router.post('/referral_code', signup.createAndStoreReferralCode.bind(this, db, blockchaindb));
router.put('/referral_code', signup.updateUserReferralWallet.bind(this, db, blockchaindb));

// Endpoint for getting tables names of a db
router.get(
  '/admin/:db/tables',
  verifyAdmin,
  admin.getDatabaseTablesList.bind(this, db, kycdb, blockchaindb, backoffice_bd, payment_db)
)

// Endpoint for getting columns names of a db
router.get(
  '/admin/:db/:table/columns',
  verifyAdmin,
  admin.getTableColumnsList.bind(this, db, kycdb, blockchaindb, backoffice_bd, payment_db)
)

// Endpoint for getting data for csv fetch data admin panle
router.get(
  '/admin/csv-data',
  verifyAdmin,
  admin.getDynamicCsvData.bind(this, db, kycdb, blockchaindb, backoffice_bd, payment_db)
)

// Endpoint for sending bulk emails
router.post(
  '/bulk-email',
  verifyAdmin,
  admin.sendEmail.bind(this),
)

// Endpoint for checking existence of user in beneficiary rewards table
router.get(
  '/admin/beneficiary-rewards/user/:username/:table',
  verifyAdmin,
  admin.checkBeneficiaryRewardsUser.bind(this, blockchain_db_back_office_user),
)

router.post(
  '/admin/beneficiary-rewards',
  verifyAdmin,
  admin.addBeneficiaryReward.bind(this, blockchain_db_back_office_user),
)

// Endpoint for insert platform miner record in table with username and wallet address
router.post(
  '/admin/platform-miner',
  verifyAdmin,
  admin.upsetPlatformMinerRecord.bind(this, blockchain_db_back_office_user),
)

// Endpoint for getting airdrop wallet panel info
router.post(
  '/admin/airdrop-wallet',
  verifyAdmin,
  admin.getAirdropWalletsInfo.bind(this, blockchain_db_back_office_user)
)

// Endpoint for airdrop wallets processing
router.post(
  '/admin/airdrop-wallets-processing',
  decryption,
  verifyAdmin,
  admin.processAirdropWallets.bind(this, blockchain_db_back_office_user),
)

// Endpoint for getting products
router.get(
  '/admin/products',
  verifyAdmin,
  admin.getProducts.bind(this, blockchain_db_back_office_user),
)

// Endpoint for adding product
router.post(
  '/admin/products',
  verifyAdmin,
  admin.addProduct.bind(this, blockchain_db_back_office_user),
)

// Endpoint fot getting payment cards details based on status of printing
router.get(
  '/admin/payment-cards',
  verifyAdmin,
  admin.getPaymentCardsDetails.bind(this, blockchain_db_back_office_user, db),
)

// Endpoint fot approving payment cards print status
router.post(
  '/admin/payment-cards',
  verifyAdmin,
  admin.approvePaymentCards.bind(this, blockchain_db_back_office_user),
)

// Endpoint for registering user through admin panel
router.post(
  '/admin/register',
  verifyAdmin,
  multer.uploadFile1.single("file"),
  admin.registerUser.bind(this, db,kycdb),
)

// Endpoint for registering user through admin panel
router.post(
  '/admin/approve-kyc',
  verifyAdmin,
  admin.approveKyc.bind(this,db, kycdb),
)

router.post(
  '/user/approve-kyc',
ensureWebToken,
  admin.approveKycUser.bind(this,db, kycdb),
)

router.post(
  '/admin/get-pin-and-password',
  verifyAdmin,
  admin.getUserPinAndPassword.bind(this,db,blockchaindb),
)


router.get("/", function (request, response) {
  response.contentType("routerlication/json");
  response.end(JSON.stringify("Node is running"));
});



router.get("*", function (req, res) {
  return res.status(200).json({
    code: 404,
    data: null,
    msg: "Invalid Request {URL Not Found}",
  });
});

router.post("*", function (req, res) {
  return res.status(200).json({
    code: 404,
    data: null,
    msg: "Invalid Request {URL Not Found}",
  });
});

function ensureWebToken(req, res, next) {
  const x_access_token = req.headers["authorization"];
  console.log("x_access_token", x_access_token)

  if (typeof x_access_token !== undefined) {
    req.token = x_access_token;
    verifyJWT(req, res, next);
  } else {
    res.sendStatus(403);
  }
}

async function verifyJWT(req, res, next) {

  jwt.verify(req.token, config.JWT_SECRET_KEY, async function (err, data) {
    if (err) {
      res.sendStatus(403);
    } else {
      const _data = await jwt.decode(req.token, {
        complete: true,
        json: true,
      });
      req.user = _data["payload"];
      next();
    }
  });
}

module.exports.routes = router;
