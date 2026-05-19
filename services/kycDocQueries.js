var kycdb = require('../utils/kycdbconnection');

module.exports = {
    insertDocument: "INSERT INTO ai_kyc_images_with_issues SET ?",
    getAllDocument: "SELECT * FROM ai_kyc_images_with_issues",
    getUserDocument: "SELECT * FROM ai_kyc_images_with_issues WHERE user_id = ?",
    getDocumentByType: "SELECT * FROM ai_kyc_images_with_issues WHERE doc_type = ?",
    getKycProgress: "SELECT * FROM ai_kyc_document_validation_progress WHERE user_name = ?",
    getKycDocsPath: `
        (select 'passport' as doc_type, user_name, document_file_path from ai_kyc_passport_service where user_name = ? order by create_time desc limit 1)
        union
        (select 'driving_license' as doc_type, user_name, document_file_path from ai_kyc_driver_license_service where user_name = ? order by create_time desc limit 1)
        union
        (select 'photo_id' as doc_type, user_name, document_file_path from ai_kyc_photo_id where user_name = ? order by create_time desc limit 1)
        union
        (select 'selfie' as doc_type, user_name, document_file_path from ai_kyc_selfie_document where user_name = ? order by create_time desc limit 1)
    `,
    getInvalidKYCDocs: `
        (select 'invalid_passport' as doc_type, document_file_path from ai_kyc_images_with_issues where user_name = ? and doc_type = 'passport' order by create_time desc limit 1)
        union
        (select 'invalid_driver_license' as doc_type, document_file_path from ai_kyc_images_with_issues where user_name = ? and doc_type = 'driver_license' order by create_time desc limit 1)
        union
        (select 'invalid_photo_id' as doc_type, document_file_path from ai_kyc_images_with_issues where user_name = ? and doc_type = 'photo_id' order by create_time desc limit 1)
        union
        (select 'invalid_selfie' as doc_type, document_file_path from ai_kyc_images_with_issues where user_name = ? and doc_type = 'selfie' order by create_time desc limit 1);
    `,
    updateKYCProgress: `
        insert into ai_kyc_document_validation_progress
        set ?
        on duplicate key update ?;
    `,
    saveValidPassport: `
        insert into
        ai_kyc_passport_service (user_name, nationality, passport_number, surname, given_names, date_of_birth, citizenship_number, place_of_birth, father_name, gender, date_of_issue, date_expiry, create_time, document_file_path)
        values (?,?,?,?,?,?,?,?,?,?,?,?,?,?);
    ;`,
    saveValidLicense: `
        insert into
        ai_kyc_driver_license_service (user_name, name, card_number, license_number, address, date_of_birth, date_expiry, create_time, document_file_path)
        values (?,?,?,?,?,?,?,?,?);
    `,
    saveValidPhotoId: `
        insert into
        ai_kyc_photo_id (user_name, name, family_name, card_number, address, date_of_birth, date_expiry, create_time, document_file_path)
        values (?,?,?,?,?,?,?,?,?);
    `,
    saveValidSelfie: `
        insert into
        ai_kyc_selfie_document (user_name, create_time, document_file_path)
        values (?,?,?);
    `,
}