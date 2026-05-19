const config = require('../config');

module.exports = {
    insertWallet: "INSERT INTO customer_wallet SET ?",
    getAllWallets: "SELECT * FROM customer_wallet",
    // getCustomerWalletByUsername: "SELECT cw.*,case when cw2.user_name is null then 0 else 1 end as checking FROM `customer_wallet` as cw left join (select distinct user_name from customer_wallet where mintable_wallet=1) as cw2 on cw2.user_name=cw.user_name WHERE cw.user_name = ? ORDER BY cw.create_time DESC",
    getCustomerWalletByUsername: "SELECT cw.*,case when cw2.user_name is null then 0 else 1 end as checking FROM `customer_wallet` as cw left join (select distinct user_name from customer_wallet where mintable_wallet !=0 ) as cw2 on cw2.user_name=cw.user_name WHERE cw.user_name = ? ORDER BY cw.create_time DESC",
    getCustomerWalletByEmail: "SELECT * FROM customer_wallet WHERE Email = ?",
    getCustomerWalletByWalletId: "SELECT * FROM customer_wallet WHERE id = ?",
    getMintableWalletAddressByUsername: `
        select account_id from customer_wallet
        where user_name = ? and mintable_wallet = 1
        union
        select 'No mintable wallet present'
        limit 1;
    `,
    // TODO: Remove below query, it is not being used any where
    // getCustomerWalletByWalletAddress: "SELECT * FROM customer_wallet WHERE Wallet_Address = ?",
    addMintableWallet: "UPDATE customer_wallet SET mintable_wallet=1 WHERE account_id = ?",
    checkUserWallte: "SELECT account_id FROM customer_wallet WHERE  user_name = ? ",
    getPlatformMiner: "SELECT * FROM platform_miners WHERE user_name = ? or account_id= ? ",
    addPlatformMiner: "INSERT INTO platform_miners  SET  ?",
    checkUserWalletPassword: "SELECT * FROM customer_wallet WHERE user_name=? AND account_id=?",
    checkUserWalletAddress: "SELECT * FROM customer_wallet WHERE user_name=? AND account_id=?",
    updateMintSession: "UPDATE customer_wallet SET last_mint_session = ? WHERE account_id = ?",
    updateCustomerWalletPassword: "UPDATE customer_wallet SET wallet_password = ? WHERE account_id = ?",
    getCustomerWalletByWalletAddress: 'select * from customer_wallet where account_id=?;',
    getCustomerWalletsByUsername: `
        select cw.*, pm.category from customer_wallet cw
        left join platform_miner pm on cw.account_id = pm.account_id
        where cw.user_name = ?;
    `,
    getPlatformMinerByUsername: `select * from platform_miner where user_name in (?);`,
    getEODRewardProcessingInfo: where => `
    select
           u.user_name,
           u.first_name,
           u.last_name,
           u.email,
           u.mobile_number,
           pm.category,
           rp.process_id as id,
           rp.*
    from ${config.blockchainDatabase}.end_of_day_reward_processing rp left join
    ${config.blockchainDatabase}.customer_wallet cw on rp.account_id = cw.account_id left join
    ${config.database}.users u on cw.user_name = u.user_name left join
    ${config.blockchainDatabase}.platform_miner pm on rp.account_id = pm.account_id
    where ${where}
    order by rp.create_time desc;
    `,
    addEODMissingRewardInfo: `
        insert into end_of_day_reward_processing (
            account_desc,
            process_desc,
            account_id,
            reward_value,
            current_balance,
            block_id,
            block_hash,
            create_time
        ) values (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?
        );
    `,
    getPlatformMinersInfo: where => `
        select miner_id as id, pm.* from
        platform_miner pm
        where ${where};
    `,
    updatePlatformMiner: `
        update platform_miner
        set
            category = ?,
            usi_limit = 0,
            update_time = CONVERT_TZ(CURRENT_TIMESTAMP,'GMT','Australia/Sydney')
        where user_name = ? and account_id = ?;
    `,
    insertPlatformMiner: `
        insert into platform_miner (
            user_name,
            account_id,
            category,
            miner_account_status,
            usi_limit,
            create_time,
            c_local_time
        ) values (
            ?,
            ?,
            ?,
            'ACTIVE',
            0,
            CURRENT_TIMESTAMP,
            CONVERT_TZ(CURRENT_TIMESTAMP,'GMT','Australia/Sydney')
        );
    `,
    getPlatformMinerBookingInfo: where => `
        select miner_booking_id as id, pmb.* from
        platform_miner_booking pmb
        where ${where};
    `,
    updateNominatedWallet: `
        update customer_wallet
        set airdrop_nominated_wallet = 1
        where account_id = ?;
    `,
    resetNominatedWallet: `
        update customer_wallet
        set airdrop_nominated_wallet = 0
        where account_id = ?;
    `,
    assignManualWalletToUser: `
        insert into
        customer_wallet (
            user_name,
            mintable_wallet,
            account_name,
            wallet_password,
            account_id,
            wallet_type,
            public_key,
            create_time,
            wallet_status
        )
        values (?);
    `,
    transferWallets: where => `
        update customer_wallet
        set user_name = ?
        where ${where};
    `,
    updatePlatformMinerUsername: where => `
        update platform_miner
        set user_name = ?
        where ${where};
    `

}
