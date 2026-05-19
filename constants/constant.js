//import { consultationDurationType } from "../modules/consultations/consultations.dto"

const constant = {


    fname: {
        minLength: 3,
        maxLength: 20,
    },
    lname: {
        minLength: 3,
        maxLength: 20,
    },
    middleName: {
        minLength: 3,
        maxLength: 20,
    },
    password: {
        minLength: 7,

    },
    accountName: {
        minLength: 5,

    },
    tableName: {
        ai_kyc_document_validation_progress: "ai_kyc_document_validation_progress",
        users: "users",
        reference_user: "reference_user",
        country: "country",
        referral_transaction: "referral_transaction",
        customer_wallet: "customer_wallet",
        platform_miner: "platform_miner",
        customer_address: 'customer_address',
        customer_address_history_log: "customer_address_history_log",
        customer_payment_card:"customer_payment_card"
    },
    otpTokenLength: {
        minLength: 6,
        maxLength: 6,
    },


}

export default constant
