const { body, param, query, check } = require("express-validator");
import ErrorMessages from "../constants/errors"
import infoMessages from "../constants/messages"
import constant from "../constants/constant"

let genderType = [
  "Male",
  "Female",

];

let otpMediumType = [
  "Email",
  "Phone"

];

let userForgotType = [
  "Username",
  "Password"

];

export const registerUserValidation = () => [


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
    .bail().custom((value) => validateUsername(value))
    .withMessage(ErrorMessages.AUTH.INVALID_USERNAME("username")),




  body("fname")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("First name"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("First name"))
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("First name"))
    .bail()
    .isLength({ min: constant.fname.minLength, max: constant.fname.maxLength })
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.MIN_MAX_LENGTH_ERROR("First name", constant.fname.minLength - 1, constant.fname.maxLength)),

  body("middleName")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("Middle name"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("Middle name"))
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("Middle name"))
    .bail()
    .isLength({ min: constant.lname.minLength, max: constant.lname.maxLength })
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.MIN_MAX_LENGTH_ERROR("Middle name", constant.lname.minLength - 1, constant.lname.maxLength)),


  body("lname")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("Last name"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("Last name"))
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("Last name"))
    .bail()
    .isLength({ min: constant.lname.minLength, max: constant.lname.maxLength })
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.MIN_MAX_LENGTH_ERROR("Last name", constant.lname.minLength - 1, constant.lname.maxLength)),



  body("gender")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("gender"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("gender"))
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("gender")).bail().custom((value) => validateGender(value))
    .withMessage("Invalid gender only allowed Male|Female"),

  body("mobileNumber")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("Mobile Number"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("Mobile Number"))
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("Mobile Number")),


  body("dateOfBirth")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("dateOfBirth"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("dateOfBirth"))
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("dateOfBirth")),

  body("email")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("email"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(
      ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("email")
    )
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("email"))
    .bail().custom((value) => validateEmail(value))
    .withMessage(ErrorMessages.AUTH.VALIDATION_FAILED("email")),

  body("password")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("password"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("password"))
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("password"))
    .bail().isLength({ min: constant.password.minLength })
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.UNSECURE_PASSWORD(constant.password.minLength)),


  body("confirmPassword")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("confirmPassword"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("confirmPassword"))
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("confirmPassword")),


  // body("referral")
  //   .exists()
  //   .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("Referral Code"))
  //   .bail()
  //   .not()
  //   .isEmpty()
  //   .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("Referral Code"))
  //   .bail()
  //   .isString()
  //   .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("Referral Code")).optional(),

];

export const loginUserValidation = () => [


  body("userName")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("userName"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(
      ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("username")
    )
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("username")),


  body("password")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("password"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("password"))
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("password"))


];



export const otpVerificationValidation = () => [


  body("otpCode")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("otpCode"))
    .bail()
    .isLength({ min: constant.otpTokenLength.minLength, max: constant.otpTokenLength.maxLength })
    .withMessage(ErrorMessages.AUTH.INVALID_OTP_TOKEN(constant.otpTokenLength.minLength, constant.otpTokenLength.maxLength)),

  body("authValue")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("authvValue"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("Auth value"))
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("Auth value"))
];

export const resendOtpValidation = () => [


  body("email")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("mobileNumber"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("Mobile number")),

  body("mobileNumber")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("mobileNumber"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("Mobile number")),

  // body("otpMediumType")
  //   .exists()
  //   .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("otpMediumType"))
  //   .bail()
  //   .not()
  //   .isEmpty()
  //   .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("Otp medium type")).bail().custom((value) => validateOtpMedium(value))
  //   .withMessage("Invalid otpMediumType only allowed Email|Phone|Both"),

];

export const forgetPasswordValidation = () => [

  body("forgotType")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("forgotType"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("Forgot type")).bail().custom((value) => validateForgotType(value))
    .withMessage("Invalid forgotType only allowed Username|Password"),

  body("authenticateMediumType")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("authenticateMediumType"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("Authenticate medium type")).bail().custom((value) => validateOtpMedium(value))
    .withMessage("Invalid authenticateMediumType only allowed Email|Phone"),

  body("email")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("email"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(
      ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("email")
    )
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("email"))
    .bail().custom((value) => validateEmail(value))
    .withMessage(ErrorMessages.AUTH.VALIDATION_FAILED("email")).optional(),

];

export const updatePasswordValidation = () => [

  body("password")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("password"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("password"))
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("password"))
    .bail().isLength({ min: constant.password.minLength })
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.UNSECURE_PASSWORD(constant.password.minLength)),

  body("confirmPassword")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("password"))
    .bail()
    .not()
    .isEmpty()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.EMPTY_VALUE("password"))
    .bail()
    .isString()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.VALUE_MUST_BE_STRING("password")),


  body("otpCode")
    .exists()
    .withMessage(ErrorMessages.COMMON_VALIDATION_ERROR.KEY_MISSING("otpCode"))
    .bail()
    .isLength({ min: constant.otpTokenLength.minLength, max: constant.otpTokenLength.maxLength })
    .withMessage(ErrorMessages.AUTH.INVALID_OTP_TOKEN(constant.otpTokenLength.minLength, constant.otpTokenLength.maxLength)),

]






function validateUsername(username) {
  //const re = /^(?!.*[_\s-]{2,})[a-zA-Z0-9][a-zA-Z0-9_\-]*[a-zA-Z0-9]$/
  const re = /^[a-zA-Z]([@_-]?[a-zA-Z0-9]+)*$/
  return re.test(String(username))
}


function validateEmail(email) {
  const re =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
  return re.test(String(email).toLowerCase())
}

const validateGender = (gender) => {
  return genderType.find((x) => x === gender) ? true : false;
};

const validateOtpMedium = (otpMedium) => {
  return otpMediumType.find((x) => x === otpMedium) ? true : false;
};

const validateForgotType = (forgotType) => {
  return userForgotType.find((x) => x === forgotType) ? true : false;
};
