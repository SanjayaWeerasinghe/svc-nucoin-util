const config = require('../config');

module.exports = {
  getAvailableToggles: 'select * from workflow_toggle;',
  getAvailableCountriesList: 'select * from country;',
  updatePlatformToggle: 'update workflow_toggle set ?;',
  updateCountryToggle: 'update country set ? where country_name=?;',
  updateAllCountriesToggle: 'update country set ?;',
  getDatabaseTablesList: `SELECT table_name as tables FROM information_schema.tables WHERE table_schema = ?;`,
  getTableColumnsList: `select COLUMN_NAME from information_schema.columns where table_schema = ? and TABLE_NAME = ?;`,
  getMultipleCustomersAddresses: `SELECT * FROM ${config.database}.customer_address WHERE user_name in (?) order by user_name;`,
  getDynamicCsvData: (cols, table) => `select ${cols} from ${table};`,
  checkUserExistenceInBeneficiaryTables: (beneficiaryUserName, table) => `
    select * from ${table} where beneficiary_user_name = '${beneficiaryUserName}'; 
  `,
  addBeneficiaryReward: (table) => `
    INSERT INTO ${table} set ?;
  `,
  updateBeneficiaryReward: (table) => `
    update ${table}
    set ?
    where system_user_name = ?;
  `,
  bulkUpdateColumnByUsername: table => `update ${config.database}.${table} set ? where user_name in (?);`,
  getManuallyCreatedWallets: `
    select cw.user_name, mw.* from manual_wallets mw left join customer_wallet cw on mw.account_id = cw.account_id
    order by mw.id desc;
  `,
  getBusineesListFromDB: 
  `SELECT * FROM business_verification_requests WHERE status in (?) order by create_time;`,
  

  storeManuallyCreatedWallets: `
    insert into
    manual_wallets (account_id, mnemonics, publicKey, type, encryptedMnemonic)
    values
    ?;
  `,
  addPlatformMinerRecord: `
  insert into platform_miner
  (user_name, account_id, category, miner_account_status, usi_limit)
  values
  (?);
  `,
  getAirdropWalletsInfo: where => `
    select distinct
      u.id,
      u.user_name,
      u.first_name,
      u.last_name,
      u.mobile_number,
      u.email,
      cw.account_id,
      cw.airdrop_nominated_wallet,
      cw.airdrop_reward_issued,
      cw.airdrop_reward_value,
      pm.category
      from
      ${config.database}.users u join ${config.blockchainDatabase}.customer_wallet cw on u.user_name = cw.user_name
      left join ${config.blockchainDatabase}.platform_miner pm on cw.account_id = pm.account_id
      where ${where};
  `,
  insertAirdropActivity: `
    insert into ${config.blockchainDatabase}.platform_airdrop_activity values ();
    select
      airdrop_activity_id
    from
      platform_airdrop_activity
    order by create_time desc
    limit 1;
  `,
  storeAirdropProcessingLogs: `
    insert into
    platform_airdrop_processing (airdrop_activity_id, user_name, account_id, old_balance, new_balance)
    values
    ?;
  `,
  updateAirdropCustomerWallet: `
    update customer_wallet
    set
      airdrop_reward_issued = 1,
      airdrop_reward_value = ?,
      airdrop_process_time = CURRENT_TIMESTAMP
    where account_id in (?);
  `,
  getProducts: `
    select * from
    product_sell_detail
    where is_remove=0
    order by id desc
    ;
    ;
  `,
  addProduct: `
    insert into product_sell_detail
    (
      item_name,
      category,
      description,
      item_sell_price,
      resource_url
    ) values (?);
  `,
  getPaymentCardsDetails: `
    select id, user_name, account_id, printed_status, create_time
    from customer_payment_card 
    where printed_status = ? and record_status = ?;
  `,
  approvePaymentCards: `
    update customer_payment_card
    set printed_status = 1
    where user_name in (?);
  `,
  registerUser: `
    insert into users
    (
      user_name,
      first_name,
      middle_name,
      last_name,
      gender,
      mobile_number,
      email,
      isVerified,
      password,
      account_status,
      create_time,
      date_of_birth,
      country_name
    ) values (?);
  `
}