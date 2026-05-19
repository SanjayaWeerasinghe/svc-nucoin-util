
const kyc = require("../dbMethod/kyc");
import constant from "../constants/constant";
import ErrorMessages from "../constants/errors"
import SuccessMessages from "../constants/messages"
var moment = require("moment");

const { errorResponse, routeResponseWithData, routeResponseOnlyMessage } = require("../utils/responses");
// Get KYC Status
exports.getKycStatus = async (kycdb, req, res) => {
    console.log("i am hit thereeee", req.user.username)
    //const user_name = req.body.userName;
    const user_name = req.user.username;

    try {
        let kycStatus = await kyc.getInformationByUniqueId(kycdb, constant.tableName.ai_kyc_document_validation_progress, "user_name", user_name);
        console.log("kycStatus", kycStatus)

        if (kycStatus.length === 0) {
            return routeResponseOnlyMessage(res, true, SuccessMessages.KYC.KYC_PROCESS_NOT_STARTED)
        }
        else {
            return routeResponseWithData(res, true, SuccessMessages.KYC.KYC_PROCESS_STARTED,
                kycStatus[0]
                , 200)
        }
    } catch (err) {
        console.log("error in getKycStatus ", err)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("Get Kyc"), 500)
    }
};


exports.getUserDetail = async (db, req, res) => {
    //const user_name = req.body.userName;
    const user_name = req.user.username;
    console.log("req", req.user)
    try {
        let user = await kyc.getInformationByUniqueId(db, constant.tableName.users, "user_name", user_name);

        return routeResponseWithData(res, true, SuccessMessages.GENERIC.ITEM_GET_SUCCESSFULLY("user"),
            user[0]
            , 200)

    } catch (err) {
        console.log("error in getKycStatus ", err)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("user get"), 500)
    }
};



exports.getUserAddressDetail = async (db, req, res) => {
    //const user_name = req.body.userName;
    const user_name = req.user.username;
    try {
        let user = await kyc.getInformationByUniqueId(db, constant.tableName.customer_address, "user_name", user_name);

        return routeResponseWithData(res, true, SuccessMessages.GENERIC.ITEM_GET_SUCCESSFULLY("user"),
            user
            , 200)

    } catch (err) {
        console.log("error in getKycStatus ", err)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("user address"), 500)
    }
};

// Store Customer address


// Store Customer address
exports.storeCustomerAddress = async (db, req, res) => {
    let address_line2, post_code
    console.log("req.user", req.user, req.body.address_line2)


    try {
        if (
            req.body.address_line2 === "undefined" ||
            req.body.address_line2 === undefined ||
            req.body.address_line2 === null ||
            req.body.address_line2 === ""
        ) {
            address_line2 = "NULL"


        }
        else {
            console.log("i am in else")
            address_line2 = req.body.address_line2

        }



        if (
            req.body.post_code === "undefined" ||
            req.body.post_code === undefined ||
            req.body.post_code === null ||
            req.body.post_code === ""
        ) { post_code = "NULL" }
        else {


            post_code = req.body.post_code
        }
        let datetime = moment().format('YYYY-MM-DD  HH:mm:ss.000');

        let storeCustomerObject = {
            username: req.user.username,
            address_line1: req.body.address_line1,
            address_line2: address_line2,
            city_town_suburb: req.body.city_town_suburb,
            state_province: req.body.state_province,
            post_code: post_code,
            country: req.body.country,
            address_type: req.body.address_type,
            create_time: datetime,
            update_time: null,

        }
        await kyc.storeCustomerAddress(db, storeCustomerObject)
        await kyc.insertCustomerAddressTOHistory(db, storeCustomerObject)
        return routeResponseOnlyMessage(res, true, SuccessMessages.GENERIC.ITEM_CREATED_SUCCESSFULLY("customer store address"))


    }
    catch (e) {
        console.log("errr", e)
        return errorResponse(res, ErrorMessages.GENERIC_ERROR.OPERATION_FAIL("store address"), 500)

    }
}



//         await db.query(
//             authQueries.getCustomerAddress,
//             user_name,
//             async function (error, results) {
//                 if (error) {
//                     return res.status(400).send({
//                         success: false,
//                         msg: "error occured",
//                         error,
//                     });
//                 } else if (results.length > 0) {
//                     try {
//                         //update customer address history here
//                         db.query(
//                             authQueries.insertCustomerAddressHistory,
//                             {
//                                 user_name: results[0].user_name,
//                                 address_line1: results[0].address_line1,
//                                 address_line2: results[0].address_line2,
//                                 city_town_suburb: results[0].city_town_suburb,
//                                 state_province: results[0].state_province,
//                                 post_code: results[0].post_code,
//                                 country: results[0].country,
//                                 region: results[0].region,
//                                 address_type: results[0].address_type,
//                                 create_time: new Date(),
//                                 update_time: null,
//                             },
//                             function (err, result) {
//                                 if (err) {
//                                     return res.status(400).send({
//                                         success: false,
//                                         msg: "customer address updates failed due to internal error",
//                                     });
//                                 } else {
//                                     var update_time = new Date();
//                                     var create_time = results[0].create_time;
//                                     //update content here
//                                     db.query(
//                                         authQueries.updateCustomerAddress,
//                                         [
//                                             address_line1,
//                                             address_line2,
//                                             city_town_suburb,
//                                             state_province,
//                                             post_code,
//                                             country,
//                                             region,
//                                             address_type,
//                                             update_time,
//                                             create_time,
//                                             user_name,
//                                         ],
//                                         function (err, result) {
//                                             if (err) {
//                                                 return res.status(400).send({
//                                                     success: false,
//                                                     msg: "customer address updates failed due to internal error",
//                                                 });
//                                             } else {
//                                                 return res.status(200).send({
//                                                     success: true,
//                                                     msg: "customer address successfully updated!",
//                                                 });
//                                             }
//                                         }
//                                     );
//                                 }
//                             }
//                         );
//                     } catch (e) {
//                         return res.status(500).send({
//                             success: false,
//                             msg: e,
//                         });
//                     }

//                     //update customer address ends here
//                 } else {
//                     var cusomerAddress = {
//                         user_name: user_name,
//                         address_line1: address_line1,
//                         address_line2: address_line2,
//                         city_town_suburb: city_town_suburb,
//                         state_province: state_province,
//                         post_code: post_code,
//                         country: country,
//                         region: region,
//                         address_type: address_type,
//                         create_time: new Date(),
//                     };
//                     let inserted = await db.query(
//                         authQueries.insertCustomerAddress,
//                         cusomerAddress
//                     );
//                     if (inserted) {
//                         return res.status(200).send({
//                             success: true,
//                             msg: "customer address added successfully",
//                         });
//                     } else {
//                         return res.status(400).send({
//                             success: false,
//                             msg: `unable to add customer address due to internal error :${err}`,
//                         });
//                     }
//                 }
//             }
//         );
//     } catch (err) {
//         return res.status(500).send({
//             success: false,
//             msg: `unable to add customer address due to internal error :${err}`,
//         });
//     }
// };