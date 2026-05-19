const { body, param, query, check } = require("express-validator");
import ErrorMessages from "../constants/errors"
import infoMessages from "../constants/messages"
import constant from "../constants/constant"



export const storeWalletValidation = () => [

    body("accountName")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("accountName"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("accountName"))
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("accountName"))
        .bail().isLength({ min: constant.accountName.minLength })
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.MIN_LENGTH_ERROR("Account name", constant.accountName.minLength)),


    body("walletPassword")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("walletPassword"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("walletPassword"))
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("walletPassword"))
        .bail().isLength({ min: constant.password.minLength })
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.UNSECURE_PASSWORD(constant.password.minLength)),

    body("walletAddress")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("walletAddress"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("walletAddress"))
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("walletAddress")),

    body("walletPublickey")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("walletPublickey"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("walletPublickey"))
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("walletPublickey")),

    body("walletType")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("walletType"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("walletType"))
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("walletType")),
];



export const resetWalletPasswordValidation = () => [



    body("walletPassword")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("walletPassword"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("walletPassword"))
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("walletPassword"))
        .bail().isLength({ min: constant.password.minLength })
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.UNSECURE_PASSWORD(constant.password.minLength)),

    body("confirmWalletPassword")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("confirmWalletPassword"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("confirmWalletPassword"))
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("confirmWalletPassword")),

    body("walletAddress")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("walletAddress"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("walletAddress"))
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("walletAddress")),


];


export const walletAddressValidation = () => [
    body("walletAddress")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("walletAddress"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("walletAddress"))
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("walletAddress")),
]

export const signatureValidation = () => [
    body("mnemonic")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("mnemonic"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("mnemonic"))
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("mnemonic")),


    body("address")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("address"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("address"))
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("address")),

    body("usi")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("usi"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("usi"))
        .bail()

]

export const privateKeyValidation = () => [
    body("privKey")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("mnemonic"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("mnemonic"))
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("mnemonic")),



]


