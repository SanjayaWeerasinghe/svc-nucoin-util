const config = require('../config')

module.exports = {
    insertUserDetails: "INSERT INTO users SET ?",
    getUserDetails: "SELECT * FROM users where id = ?",
    updateUserDetails: "UPDATE users SET firstname = ? , middle_name = ? , lastname = ? , mobile_number = ? where id = ?",
    deleteUserDetails: "SELECT * FROM users where id = ?",
    insertUserHistoryLog: "INSERT INTO users_history_log SET ?",
    getUserByUsername: "SELECT * FROM users where user_name = ?",
    callToBookingStoredProcedure : "call book_miner_slot(? , ? , ?)",
    callToBookingStoredProcedureV1 : "call book_miner_slot_v1(? , ? , ?, @booking_id); select @booking_id as booking_id;",
    rollbackMinerBookingStoredProcedure: "call rollback_book_miner_slot_v1(?)",
    updateUserMinerFeesStatus: 'update users set miner_fees_received = ?, fees_received_date = ? where user_name = ?',
    updateToggleByUsername: 'update users set ? where user_name=?',
    updateAllUsersToggle: 'update users set ?;',
    updateUserInfoFromAdminPanel: 'update users set ? where user_name=?;',
    getUsersUsingWildcard: where => `
        select distinct
            u.id,
            u.user_name,
            u.first_name,
            u.middle_name,
            u.last_name,
            u.country_name,
            u.gender,
            u.mobile_number,
            u.email,
            u.account_status,
            u.isVerified,
            u.miner_fees_received,
            u.create_time,
            u.update_time,
            pm.category as platform_miner_category,
            count(cw.account_id) as wallets_count,
            kvp.kyc_status
        from ${config.database}.users u
        left join ${config.blockchainBackofficeDatabase}.platform_miner pm on u.user_name = pm.user_name
        left join ${config.blockchainBackofficeDatabase}.customer_wallet cw on u.user_name = cw.user_name
        left join ${config.kycDatabase}.ai_kyc_document_validation_progress kvp on u.user_name = kvp.user_name
        where ${where}
        group by u.user_name;
    `,
    getUsersUsingWildcard2: where => `
        select
            u.id,
            u.user_name,
            u.first_name,
            u.middle_name,
            u.last_name,
            u.country_name,
            u.gender,
            u.mobile_number,
            u.email,
            u.account_status,
            u.isVerified,
            u.miner_fees_received,
            u.create_time,
            u.update_time,
            kvp.kyc_status,
            count(cw.account_id) as wallets_count
        from ${config.database}.users u
        left join ${config.kycDatabase}.ai_kyc_document_validation_progress kvp on u.user_name = kvp.user_name
        left join ${config.blockchainDatabase}.customer_wallet cw on u.user_name = cw.user_name
        where ${where}
        group by u.user_name
        order by u.user_name;
    `,
    getUsersByEmail: `select user_name, email from users where email in (?)`,
};
