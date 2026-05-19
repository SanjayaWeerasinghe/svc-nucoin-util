const { body, param, query, check } = require("express-validator");
import ErrorMessages from "../constants/errors"
import infoMessages from "../constants/messages"
import constant from "../constants/constant"

export const getkMinerCategoryValidation = () => [

    query("walletAddress")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("walletAddress"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("walletAddress")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("walletAddress"))

];

export const getEmailMessagesForMinerRegistrationValidations = () => [

    query("messageCategory")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("messageCategory"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("messageCategory")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("messageCategory")),

    query("usedBy")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("usedBy"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("usedBy")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("usedBy"))

];


export const sendEmailForMinerRegistrationValidations = () => [

    body("walletName")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("walletName"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("walletName")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("walletName")),

    body("walletAddress")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("walletAddress"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("walletAddress")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("walletAddress")),

    body("walletBalance")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("walletBalance"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("walletBalance")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("walletBalance")),


    body("emailPurpose")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("emailPurpose"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("emailPurpose")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("emailPurpose"))

];


export const updateMintSessionValidationValidations = () => [

    body("address")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("address"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("address")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("address")),
];
