const { body, param, query, check } = require("express-validator");
import ErrorMessages from "../constants/errors"
import infoMessages from "../constants/messages"
import constant from "../constants/constant"

export const getKycValidation = () => [

    body("userName")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("userName"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("userName")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("userName"))

];


export const storeCustomerAddressValidation = () => [



    body("address_line1")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("address_line1"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("address_line1")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("address_line1")),


    body("city_town_suburb")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("city_town_suburb"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("city_town_suburb")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("city_town_suburb")),


    body("state_province")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("state_province"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("state_province")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("state_province")),


    body("country")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("country"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("country")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("country")),



    body("address_type")
        .exists()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("address_type"))
        .bail()
        .not()
        .isEmpty()
        .withMessage(
            ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("address_type")
        )
        .bail()
        .isString()
        .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("address_type")),





];

