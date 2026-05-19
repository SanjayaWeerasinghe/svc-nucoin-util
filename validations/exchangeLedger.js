const { body, param, query, check } = require("express-validator");
//const messages = require("../localization/messages");
//const { validateScopeOfWork, validateselectedGoods } = require("../validates/valuesValidate");
//let UserToggleType = "toggle_signup_otp" | "Female";
let UserToggleType = [
  "toggle_signup_otp",
  "toggle_login_otp",
  "toggle_kyc",
  "toggle_all",
];

export const updateExchangeLedgerValidation = () => [
  query("country")
    .exists()
    .withMessage("country key is missing")
    .bail()
    .not()
    .isEmpty()
    .withMessage(
      "country can't be empty if country not exist don't give the key"
    )
    .bail()
    .isString()
    .withMessage("country value must be string")
    .bail()
    .optional(),

  query("username")
    .exists()
    .withMessage("username key is missing")
    .bail()
    .not()
    .isEmpty()
    .withMessage(
      "username can't be empty if username not exist don't give the key"
    )
    .bail()
    .isString()
    .withMessage("username value must be string")
    .bail()
    .optional(),

  query("toggle_column")
    .exists()
    .withMessage("toggle value key is missing")
    .bail()
    .not()
    .isEmpty()
    .withMessage("Please provide toggle value")
    .bail()
    .isString()
    .withMessage("toggle value must be string")

];

const validateToggleType = (toggle_column) => {
  return UserToggleType.find((x) => x === toggle_column) ? true : false;
};
