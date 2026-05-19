const backofficeQueries = require('../services/backoffice');
const adminQueries = require('../services/queries');
const userQueries = require('../services/userQueries');
const walletQueries = require('../services/walletQueries');
const queries = require('../services/queries');
const { parse } = require('json2csv');
const emailUtility = require("../utils/emailUtility");
const moment = require('moment');
const { createAirdropApiTreasury } = require("../utils/utils");
const commanDbMethods = require("../dbMethod/common");
const { uuid } = require("uuidv4");
const bigDecimal = require('js-big-decimal');
const jwt = require("jsonwebtoken");
const CryptoJS = require("crypto-js");
const config = require('../config');
const { encrypt } = require('../utils/utils');
const axios = require("axios")
const fs = require('fs');
const path = require('path');
var FormData = require('form-data');
const { body } = require('express-validator');

const gpc = require('generate-pincode');

let api, treasury;

exports.loginAdminPanelUser = async (db, req, res) => {
  console.log("Admin Login")
  const { username, password } = req.body;

  if (!username) {
    return res.status(200).send({
      success: false,
      message: 'username is required',
    })
  }

  if (!password) {
    return res.status(200).send({
      success: false,
      message: 'password is required',
    })
  }

  db.query(
    backofficeQueries.GET_BACKOFFICE_EMPLOYEE_BY_USERNAME,
    [username],
    (err, result) => {
      if (err) {
        return res.status(200).send({
          success: false,
          message: 'Unable to login as something went wrong. Please try again',
          error: err,
        });
      }

      if (!Array.isArray(result) || !result.length) {
        return res.status(200).send({
          success: false,
          message: 'Invalid login credentials. Please check username or password',
        });
      }

      const { password: dbPassword } = result[0];

      // Here encrypt db pwd, match with user provided pwd.
      let decryptedUserPassword;
      let isPasswordMatching;
      try {
        decryptedUserPassword = dbPassword && CryptoJS.enc.Utf8.stringify(CryptoJS.AES.decrypt(dbPassword, config.adminPanelPasswordEncKey));
        isPasswordMatching = decryptedUserPassword === password;
      } catch (e) {
        return res.status(200).send({
          success: false,
          message: 'Invalid login credentials. Please check username or password',
          error: e,
        });
      }

      let jwtToken = null;
      if (isPasswordMatching) {
        jwtToken = jwt.sign(
          {
            username: username,
          },
          config.adminTokenSecretKey,
          {
            expiresIn: config.SESSION_EXPIRES_IN,
          }
        );
      }

      if (isPasswordMatching) {
        return res.status(200).send({
          success: true,
          message: 'Logged in successfully',
          token: jwtToken
        });
      }

      return res.status(200).send({
        success: false,
        message: 'Invalid login credentials. Please check username or password',
      });
    }
  )
}

exports.getCurrentBackofficeEmployeeInfo = async (db, req, res) => {
  const { token, username } = req.params;

  if (!token) {
    return res.status(400).send({
      success: false,
      msg: 'token is required',
    });
  }

  if (!username) {
    return res.status(400).send({
      success: false,
      msg: 'username is required',
    });
  }

  db.query(
    backofficeQueries.GET_EMPLOYEE_INFO,
    [token, username],
    (err, result) => {
      if (err) {
        return res.status(400).send({
          success: false,
          msg: 'Unable to get information',
          error: err,
        });
      }

      if (!(result && Array.isArray(result) && result.length > 0)) {
        return res.status(400).send({
          success: false,
          msg: 'You are not authorized to use this panel',
        });
      }

      const { back_office_employee_user_name } = result[0];

      const accessiblePanels = result.map(result => result.back_office_panel_id);

      const userInfo = {
        username: back_office_employee_user_name,
        accessiblePanels: accessiblePanels
      };

      return res.status(200).send({
        success: true,
        msg: 'Fetched info successfully',
        data: { ...userInfo },
      });
    }
  );
}

exports.logEmployeeBackofficeActivity = async (db, req, res) => {
  const { backoffice_employee_username, actioned_username, panel_id, msg } = req.body;

  if (!msg) {
    return res.status(400).send({
      success: false,
      msg: 'msg is required',
    });
  }

  if (!backoffice_employee_username) {
    return res.status(400).send({
      success: false,
      msg: 'backoffice_employee_username is required',
    });
  }

  if (!panel_id) {
    return res.status(400).send({
      success: false,
      msg: 'panel_id is required',
    });
  }

  db.query(
    backofficeQueries.POST_EMPLOYEE_ACTIVITY,
    [backoffice_employee_username, actioned_username, panel_id, msg],
    (err, _) => {
      if (err) {
        return res.status(400).send({
          success: false,
          msg: 'Unable to store employee backoffice activity',
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: 'Activity posted successfully',
      });
    }
  );
}

exports.logLedgerXUpdateActivity = async (db, req, res) => {
  const {
    user_name,
    email,
    nucoin_kyc_status,
    ledgerx_response,
    response_status,
    session_id,
  } = req.body;

  if (!email) {
    return res.status(200).send({
      success: false,
      msg: 'email is required',
    });
  }

  if (nucoin_kyc_status !== 0 && nucoin_kyc_status !== 1 && nucoin_kyc_status !== 2) {
    return res.status(200).send({
      success: false,
      msg: 'nucoin_kyc_status is required and its value can be 0 or 1 or 2 only',
    });
  }

  if (!ledgerx_response) {
    return res.status(200).send({
      success: false,
      msg: 'ledgerx_response is required',
    });
  }

  if (response_status !== 0 && response_status !== 1 && response_status !== 2) {
    return res.status(200).send({
      success: false,
      msg: 'response_status is required and its value can be 0 or 1 or 2 only',
    });
  }

  if (!session_id) {
    return res.status(200).send({
      success: false,
      msg: 'session_id is required',
    });
  }

  db.query(
    backofficeQueries.POST_LEDGER_X_ACTIVITY,
    [user_name, email, nucoin_kyc_status, JSON.stringify(ledgerx_response), response_status, session_id],
    (err, _) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: `Unable to store ledger x update for email: ${email}`,
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: `Ledger X update posted successfully for email ${email}`,
      });
    }
  );
}

exports.getDatabaseTablesList = async (customerDb, kycDb, blockchainDb, backofficeDb, paymentDb, req, res) => {
  const { db } = req.params;

  if (!db) {
    return res.status(200).send({
      success: false,
      msg: 'db name is required in url param like /admin/DB_NAME_HERE/tables',
    });
  }

  let requiredDb = null;

  if (db.startsWith('ai_kyc_db')) {
    requiredDb = kycDb
  } else if (db.startsWith('back_office_platform_db')) {
    requiredDb = backofficeDb
  } else if (db.startsWith('blockchain_db')) {
    requiredDb = blockchainDb
  } else if (db.startsWith('customer_db')) {
    requiredDb = customerDb
  } else if (db.startsWith('payment_platform_db')) {
    requiredDb = paymentDb
  }

  if (!requiredDb) {
    return res.status(200).send({
      success: false,
      msg: 'db name in url param is not valid',
    });
  }

  requiredDb.query(
    queries.getDatabaseTablesList,
    db,
    (err, results) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: 'Unable to fetch tables list',
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: 'Fetched tables list successfully',
        tables: results.map(result => result.tables),
      });
    }
  );
}

exports.getTableColumnsList = async (customerDb, kycDb, blockchainDb, backofficeDb, paymentDb, req, res) => {
  const { db, table } = req.params;

  if (!db) {
    return res.status(200).send({
      success: false,
      msg: 'db name is required in url param like /admin/DB_NAME_HERE/TABLE_NAME_HERE/columns',
    });
  }

  if (!table) {
    return res.status(200).send({
      success: false,
      msg: 'table name is required in url param like /admin/DB_NAME_HERE/TABLE_NAME_HERE/columns',
    });
  }

  let requiredDb = null;

  if (db.startsWith('ai_kyc_db')) {
    requiredDb = kycDb
  } else if (db.startsWith('back_office_platform_db')) {
    requiredDb = backofficeDb
  } else if (db.startsWith('blockchain_db')) {
    requiredDb = blockchainDb
  } else if (db.startsWith('customer_db')) {
    requiredDb = customerDb
  } else if (db.startsWith('payment_platform_db')) {
    requiredDb = paymentDb
  }

  if (!requiredDb) {
    return res.status(200).send({
      success: false,
      msg: 'db name in url param is not valid',
    });
  }

  requiredDb.query(
    queries.getTableColumnsList,
    [db, table],
    (err, results) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: 'Unable to fetch table columns list',
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: 'Fetched table columns list successfully',
        columns: results.map(result => result.COLUMN_NAME),
      });
    }
  );
}

exports.getDynamicCsvData = async (customerDb, kycDb, blockchainDb, backofficeDb, paymentDb, req, res) => {

  const { columns, db, table } = req.query;

  if (!columns) {
    return res.status(200).send({
      success: false,
      msg: 'columns are required'
    });
  }

  if (!db) {
    return res.status(200).send({
      success: false,
      msg: 'db is required'
    });
  }

  if (!table) {
    return res.status(200).send({
      success: false,
      msg: 'table is required'
    });
  }

  let requiredDb = null;

  if (db.startsWith('ai_kyc_db')) {
    requiredDb = kycDb
  } else if (db.startsWith('back_office_platform_db')) {
    requiredDb = backofficeDb
  } else if (db.startsWith('blockchain_db')) {
    requiredDb = blockchainDb
  } else if (db.startsWith('customer_db')) {
    requiredDb = customerDb
  } else if (db.startsWith('payment_platform_db')) {
    requiredDb = paymentDb
  }

  if (!requiredDb) {
    return res.status(200).send({
      success: false,
      msg: 'db name in url param is not valid',
    });
  }

  const requiredColumns = Object.values(JSON.parse(columns));

  requiredDb.query(
    queries.getDynamicCsvData(requiredColumns.join(','), table),
    (err, result) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: 'Unable to fetch data',
          error: err,
        });
      }

      const data = parse(result, { fields: requiredColumns })

      return res.status(200).send({
        success: true,
        msg: 'Fetched data successfully',
        data: data
      })
    }
  );
}

exports.sendEmail = async (req, res) => {
  const {
    name,
    email,
    subject,
    body,
  } = req.body;

  if (!name) {
    return res.status(200).send({
      success: false,
      msg: 'name is required'
    });
  }

  if (!email) {
    return res.status(200).send({
      success: false,
      msg: 'email is required'
    });
  }

  if (!subject) {
    return res.status(200).send({
      success: false,
      msg: 'subject is required'
    });
  }

  if (!body) {
    return res.status(200).send({
      success: false,
      msg: 'body is required'
    });
  }

  emailUtility.transporter.sendMail(
    emailUtility.mailOptions(
      email,
      subject,
      `Hi ${name},
      ${body}`,
    ),
    (err, info) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: `Failed to send email to ${email}. Please try again later`,
        });
      }

      return res.status(200).send({
        success: true,
        msg: 'Sent email successfully',
        data: info,
      });
    });
}

exports.checkBeneficiaryRewardsUser = async (db, req, res) => {
  const { username, table } = req.params;

  if (!username) {
    return res.status(200).send({
      success: false,
      msg: 'username is required in url',
    });
  }

  if (!table) {
    return res.status(200).send({
      success: false,
      msg: 'table name is required in url',
    });
  }

  db.query(
    queries.checkUserExistenceInBeneficiaryTables(username, table),
    (err, result) => {
      if (err) {
        return res.status(400).send({
          success: false,
          msg: 'Unable to fetch user',
          error: err,
        });
      }

      if (!(result && Array.isArray(result))) {
        return res.status(200).send({
          success: false,
          msg: 'Unable to fetch data successfully',
        })
      }

      if (result.length > 0) {
        return res.status(200).send({
          success: true,
          msg: 'Fetched data successfully',
          result: result[0],
          doesUserExist: true,
        })
      }

      return res.status(200).send({
        success: true,
        msg: 'Fetched data successfully',
        doesUserExist: false,
      })
    }
  );
}

exports.addBeneficiaryReward = async (db, req, res) => {
  const {
    system_user_name,
    reward_accounts,
    system_account_id,
    system_account_key,
    beneficiary_user_name,
    beneficiary_account_id,
    reward_percent,
    reward_value,
    beneficiary_position_description,
    isUpdating,
    selected_table,
    category,
  } = req.body;

  if (!selected_table) {
    return res.status(200).send({
      success: false,
      msg: 'selected_table is required',
    })
  }

  if (isUpdating === null || isUpdating === undefined) {
    return res.status(200).send({
      success: false,
      msg: 'isUpdating is required',
    })
  }

  if (!system_user_name) {
    return res.status(200).send({
      success: false,
      msg: 'system_user_name is required',
    })
  }

  // Check for reward_accounts only if current table is platinum or silver or gold only
  if (
    (
      selected_table === 'platform_diamond_beneficiary_reward' ||
      selected_table === 'platform_silver_bundle_beneficiary_reward' ||
      selected_table === 'platform_special_gold_beneficiary_reward'
    ) && !reward_accounts) {
    return res.status(200).send({
      success: false,
      msg: 'reward_accounts is required',
    })
  }

  if (!system_account_id) {
    return res.status(200).send({
      success: false,
      msg: 'system_account_id is required',
    })
  }

  if (!system_account_key) {
    return res.status(200).send({
      success: false,
      msg: 'system_account_key is required',
    })
  }

  if (!beneficiary_user_name) {
    return res.status(200).send({
      success: false,
      msg: 'beneficiary_user_name is required',
    })
  }

  if (!beneficiary_account_id) {
    return res.status(200).send({
      success: false,
      msg: 'beneficiary_account_id is required',
    })
  }

  // Check for reward_percent only if current table is platinum or tech only
  if (
    (
      selected_table === 'platform_platinum_beneficiary_reward' ||
      selected_table === 'platform_tech_beneficiary_reward'
    ) && !reward_percent) {
    return res.status(200).send({
      success: false,
      msg: 'reward_percent is required',
    })
  }

  if (!reward_value) {
    return res.status(200).send({
      success: false,
      msg: 'reward_value is required',
    })
  }

  if (!category) {
    return res.status(200).send({
      success: false,
      msg: 'category is required'
    });
  }

  // Records in case of update
  const valuesToUpdate = {
    system_user_name,
    reward_accounts,
    system_account_id,
    system_account_key,
    beneficiary_user_name,
    beneficiary_account_id,
    reward_percent,
    reward_value,
    beneficiary_position_description,
  }

  if (
    selected_table !== 'platform_platinum_beneficiary_reward' &&
    selected_table !== 'platform_tech_beneficiary_reward'
  ) {
    delete valuesToUpdate.reward_percent
  }

  if (
    selected_table !== 'platform_diamond_beneficiary_reward' &&
    selected_table !== 'platform_silver_bundle_beneficiary_reward' &&
    selected_table !== 'platform_special_gold_beneficiary_reward'
  ) {
    delete valuesToUpdate.reward_accounts
  }

  isUpdating && delete valuesToUpdate.system_user_name;

  if (!isUpdating) {
    valuesToUpdate.create_time = moment().toISOString();
    valuesToUpdate.c_local_time = moment().toISOString();
  } else {
    valuesToUpdate.update_time = moment().toISOString();
  }

  db.query(
    isUpdating ? queries.updateBeneficiaryReward(selected_table) : queries.addBeneficiaryReward(selected_table),
    isUpdating ? [valuesToUpdate, system_user_name] : [valuesToUpdate],
    (err, result) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: `Unable to ${isUpdating ? 'update' : 'add'} beneficiary record`,
          error: err,
        });
      }

      const whereClause = `pm.user_name = '${beneficiary_user_name}' and pm.account_id = '${beneficiary_account_id}'`;

      db.query(
        walletQueries.getPlatformMinersInfo(whereClause),
        (err, result) => {
          if (err) {
            return res.status(200).send({
              success: false,
              msg: `${isUpdating ? 'Updated' : 'Added'} beneficiary record but unable to update platform miner record. Please do that manually`,
              error: err,
            });
          }

          const isPlatformMinerRecordPresent = result && result.length;

          db.query(
            isPlatformMinerRecordPresent ?
              walletQueries.updatePlatformMiner : walletQueries.insertPlatformMiner,
            isPlatformMinerRecordPresent ?
              [category, beneficiary_user_name, beneficiary_account_id] :
              [beneficiary_user_name, beneficiary_account_id, category],
            (err, _) => {
              if (err) {
                return res.status(200).send({
                  success: false,
                  msg: `${isUpdating ? 'Updated' : 'Added'} beneficiary record but unable to update platform miner record. Please do that manually`,
                  error: err,
                });
              }
              return res.status(200).send({
                success: true,
                msg: `${isUpdating ? 'Updated' : 'Added'} beneficiary record successfully`,
              });
            }
          );
        }
      );
    }
  );
};

exports.getCustomerAddressForUserInfoPanel = async (db, req, res) => {
  const { usernames } = req.body;

  if (!usernames || !Array.isArray(usernames) || !usernames.length) {
    return res.status(400).send({
      success: false,
      msg: "usernames array with at least one username is required",
    });
  }

  db.query(
    adminQueries.getMultipleCustomersAddresses,
    [usernames],
    (error, results) => {
      if (error) {
        return res.status(400).send({
          success: false,
          msg: `error occurred`,
          error,
        });
      }

      if (!results.length) {
        return res.status(200).send({
          success: false,
          msg: "No data found ",
          data: [],
        });
      }

      /*
         First process user data in following format.
         [
           {
             user_id_1: {
               user 1 data
             }
           },
           {
             user_id_2: {
               user 2 data
             }
           },
         ]
       */
      const addressData = results.map(addressRow => {
        return {
          [addressRow.id]: { ...addressRow },
        }
      });

      return res.status(200).send({
        success: true,
        msg: "Customers Addresses fetched successfully",
        data: addressData,
      });
    }
  );
};

exports.bulkUpdateColumnByUsername = async (db, req, res) => {
  const {
    usernames,
    column,
    value,
    table_name,
    reqType,
  } = req.body;

  if (!usernames) {
    return res.status(200).send({
      success: false,
      msg: 'usernames array is required',
    });
  }

  if (!Array.isArray(usernames) || !usernames.length) {
    return res.status(200).send({
      success: false,
      msg: 'usernames array with at least one value is required',
    });
  }

  if (!column || typeof column !== 'string') {
    return res.status(200).send({
      success: false,
      msg: 'column string is required',
    });
  }

  if (!value && value != 0) {
    return res.status(200).send({
      success: false,
      msg: 'value is required',
    });
  }

  if (!table_name || typeof table_name !== 'string') {
    return res.status(200).send({
      success: false,
      msg: 'table_name is required',
    });
  }

  if (!reqType) {
    return res.status(200).send({
      success: false,
      msg: 'reqType is required',
    });
  }

  if (!['user', 'address'].includes(reqType)) {
    return res.status(200).send({
      success: false,
      msg: 'reqType can only be "user" or "address"',
    });
  }


  db.query(
    adminQueries.bulkUpdateColumnByUsername(table_name),
    [{ [column]: value }, usernames],
    (err, updateResult) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: `Unable to update ${table_name}'s column: ${column} with value ${value}`,
          error: err,
        });
      }

      if (reqType === 'user') {
        const where = `u.user_name in ('${usernames.join("','")}')`;
        db.query(
          userQueries.getUsersUsingWildcard2(where),
          (err, updatedRows) => {
            if (err) {
              return res.status(200).send({
                success: true,
                msg: `Updated ${updateResult.changedRows} rows. ${table_name} table's column ${column} with value ${value} updated successfully`,
                updatedRowsFetched: false,
                updatedRows: [],
                error: err,
              });
            }

            /*
             First process user data in following format.
             [
               {
                 user_id_1: {
                   user 1 data
                 }
               },
               {
                 user_id_2: {
                   user 2 data
                 }
               },
             ]
           */
            const usersData = updatedRows.map(user => {
              return {
                [user.id]: { ...user },
              }
            });


            return res.status(200).send({
              success: true,
              msg: `Updated ${updateResult.changedRows} rows. ${table_name} table's column ${column} with value ${value} updated successfully`,
              updatedRowsFetched: true,
              updatedRows: usersData,
            });
          }
        )
      } else if (reqType === 'address') {
        db.query(
          adminQueries.getMultipleCustomersAddresses,
          [usernames],
          (err, updatedRows) => {
            if (err) {
              return res.status(200).send({
                success: true,
                msg: `Updated ${updateResult.changedRows} rows. ${table_name} table's column ${column} with value ${value} updated successfully`,
                updatedRowsFetched: false,
                updatedRows: [],
                error: err,
              });
            }

            /*
             First process user data in following format.
             [
               {
                 user_id_1: {
                   user 1 data
                 }
               },
               {
                 user_id_2: {
                   user 2 data
                 }
               },
             ]
           */
            const addressData = updatedRows.map(addressRow => {
              return {
                [addressRow.id]: { ...addressRow },
              }
            });


            return res.status(200).send({
              success: true,
              msg: `Updated ${updateResult.changedRows} rows. ${table_name} table's column ${column} with value ${value} updated successfully`,
              updatedRowsFetched: true,
              updatedRows: addressData,
            });
          }
        )
      }
    }
  );
}

exports.getManuallyCreatedWallets = async (db, req, res) => {
  db.query(
    adminQueries.getManuallyCreatedWallets,
    (err, results) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: 'Unable to fetch created wallets',
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: 'Fetched manually created wallets successfully',
        wallets: results,
      });
    }
  )
}

exports.storeManuallyCreatedWallets = async (db, req, res) => {
  const { wallets } = req.body;

  if (!wallets) {
    return res.status(200).send({
      success: false,
      msg: 'wallets array is required',
    });
  }

  if (!Array.isArray(wallets)) {
    return res.status(200).send({
      success: false,
      msg: 'wallets array is required',
    });
  }

  const areWalletsNotValid = wallets.some(wallet => {
    !wallet.account_id || !wallet.mnemonics || !wallet.public_key || !wallet.type || !wallet.encrypted_mnemonics
  });

  if (areWalletsNotValid) {
    return res.status(200).send({
      success: false,
      msg: 'All wallets in payload must contain account_id, mnemonics, type, public_key and encrypted_mnemonics',
    });
  }

  const mappedWallets = wallets.map(wallet => {
    return [wallet.account_id, wallet.mnemonics, wallet.public_key, wallet.type, wallet.encrypted_mnemonics]
  });

  db.query(
    adminQueries.storeManuallyCreatedWallets,
    [mappedWallets],
    (err, _) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: 'Unable to stored created wallets. Please try again',
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: 'Stored created wallets successfully',
        error: err,
      });
    }
  )
}

exports.assignManualWalletToUser = async (customerDb, blockchainDb, req, res) => {
  const {
    username,
    mintable_wallet,
    account_name,
    wallet_password,
    account_id,
    wallet_type,
    public_key
  } = req.body;

  if (!username) {
    return res.status(200).send({
      success: false,
      msg: 'username is required',
    });
  }

  if (!mintable_wallet && mintable_wallet !== 0) {
    return res.status(200).send({
      success: false,
      msg: 'mintable_wallet is required',
    });
  }

  if (!account_name) {
    return res.status(200).send({
      success: false,
      msg: 'account_name is required',
    });
  }

  if (!wallet_password) {
    return res.status(200).send({
      success: false,
      msg: 'wallet_password is required',
    });
  }

  if (!account_id) {
    return res.status(200).send({
      success: false,
      msg: 'account_id is required',
    });
  }

  if (!wallet_type) {
    return res.status(200).send({
      success: false,
      msg: 'wallet_type is required',
    });
  }

  if (!public_key) {
    return res.status(200).send({
      success: false,
      msg: 'public_key is required',
    });
  }

  customerDb.query(
    userQueries.getUserByUsername,
    username,
    (err, user) => {
      if (err || !user) {
        return res.status(200).send({
          success: false,
          msg: `Unable to find required user with username ${username}`,
          error: err,
        });
      }

      if (!user.length > 0) {
        return res.status(200).send({
          success: false,
          msg: `No user exists with username ${username}`,
        });
      }

      // If we are here, it means user exists so a wallet can be assigned to him
      blockchainDb.query(
        walletQueries.assignManualWalletToUser,
        [
          [
            username,
            mintable_wallet,
            account_name,
            wallet_password,
            account_id,
            wallet_type,
            public_key,
            moment().toISOString(),
            'Valid'
          ]
        ],
        (err, _) => {
          if (err) {
            return res.status(200).send({
              success: false,
              msg: `Unable assign wallet to user ${username}`,
              error: err,
            });
          }

          return res.status(200).send({
            success: true,
            msg: `Assigned wallet to user ${username} successfully`
          });
        }
      );
    }
  );
};

exports.upsetPlatformMinerRecord = async (db, req, res) => {
  const {
    username,
    account_id,
    usi_limit,
    category,
    miner_account_status
  } = req.body;

  if (!username) {
    return res.status(200).send({
      success: false,
      msg: 'username is required'
    });
  }

  if (!account_id) {
    return res.status(200).send({
      success: false,
      msg: 'account_id is required'
    });
  }

  if (!usi_limit && usi_limit !== 0) {
    return res.status(200).send({
      success: false,
      msg: 'usi_limit is required'
    });
  }

  if (!category) {
    return res.status(200).send({
      success: false,
      msg: 'category is required'
    });
  }

  const allowedCategories = [
    'SILVER',
    'GOLD',
    'S-BUNDLE',
    'PLATINUM',
    'TECH',
    'DIAMOND',
  ];

  if (!allowedCategories.includes(category)) {
    return res.status(200).send({
      success: false,
      msg: `category can only be one from [${allowedCategories.join(',')}]`,
    });
  }

  if (!miner_account_status) {
    return res.status(200).send({
      success: false,
      msg: 'miner_account_status is required'
    });
  }

  const allowedMinerAccountStatus = ['ACTIVE', 'INACTIVE'];

  if (!allowedMinerAccountStatus.includes(miner_account_status)) {
    return res.status(200).send({
      success: false,
      msg: `miner_account_status can only be one from [${allowedMinerAccountStatus.join(',')}]`,
    });
  }

  db.query(
    adminQueries.addPlatformMinerRecord,
    [[username, account_id, category, miner_account_status, usi_limit]],
    (err, _) => {
      if (err) {
        let errorCode, msg;
        if (typeof err === 'object') {
          errorCode = err.code;
        }

        if (errorCode === 'ER_DUP_ENTRY') {
          msg = 'Wallet address is already present in Platform Miner List'
        }

        return res.status(200).send({
          success: false,
          msg: msg ? msg : `Unable to update status of user ${username}`,
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: `Updated status of user ${username} successfully`,
      });
    }
  );
};

exports.getAirdropWalletsInfo = async (db, req, res) => {
  const {
    username,
    walletAddress,
    walletNominated,
    rewardIssued,
    rewardValue,
    category,
  } = req.body;

  const valuesToFilterRowsOn = [];

  if (username) {
    valuesToFilterRowsOn.push(`u.user_name like "${username}"`);
  }

  if (walletAddress) {
    valuesToFilterRowsOn.push(`cw.account_id like "${walletAddress}"`);
  }

  if (walletNominated || walletNominated === 0) {
    valuesToFilterRowsOn.push(`cw.airdrop_nominated_wallet = ${walletNominated}`);
  }

  if (rewardIssued || rewardIssued === 0) {
    valuesToFilterRowsOn.push(`cw.airdrop_reward_issued = ${rewardIssued}`);
  }

  if (rewardValue || rewardValue === 0) {
    valuesToFilterRowsOn.push(`cw.airdrop_reward_value = ${rewardValue}`);
  }

  if (category && category !== 'N/A') {
    valuesToFilterRowsOn.push(`pm.category like "${category}"`);
  }

  const whereClause = valuesToFilterRowsOn.join(' AND ');

  if (!whereClause) {
    return res.status(200).send({
      success: false,
      msg: 'No search field is provided'
    });
  }

  db.query(
    adminQueries.getAirdropWalletsInfo(whereClause),
    (err, results) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: 'Unable to find records',
          error: err,
        });
      }

      const mappedResults = results.map(r => {
        return { ...r, id: uuid() }
      })

      return res.status(200).send({
        success: true,
        msg: 'Fetched records successfully',
        results: mappedResults
      })
    }
  );
};

exports.processAirdropWallets = async (db, req, res) => {
  const {
    wallets,
    reward_amount,
    treasury_mnemonics,
  } = req.body;

  if (!wallets) {
    return res.status(200).send({
      success: false,
      msg: 'wallets required',
    });
  }

  if (!Array.isArray(wallets) || !wallets.length) {
    return res.status(200).send({
      success: false,
      msg: 'wallets array is required with at least one value',
    });
  }

  if (!reward_amount) {
    return res.status(200).send({
      success: false,
      msg: 'reward_amount is required',
    });
  }

  if (!treasury_mnemonics) {
    return res.status(200).send({
      success: false,
      msg: 'treasury_mnemonics is required',
    });
  }

  if (!api || !treasury) {
    const { api: airdropApi, treasury: airdropTreasury } = await createAirdropApiTreasury(treasury_mnemonics)
    api = airdropApi;
    treasury = airdropTreasury;
  }

  try {
    let mappedUsersWithWalletBalances = {}
    // Store user names in mapping object
    wallets.forEach(wallet => mappedUsersWithWalletBalances[wallet.account_id] = { user_name: wallet.user_name });
    const walletAddresses = Object.keys(mappedUsersWithWalletBalances);

    // Fetch old balance of wallets and store in mapping object
    // TODO: replace below line first map with upper variable 'walletAddresses' as both doing same thing
    const txs = await Promise.all(wallets.map(wallet => wallet.account_id).map(async wallet => {
      const { data: balance } = await api.query.system.account(wallet);
      mappedUsersWithWalletBalances[wallet] = {
        ...mappedUsersWithWalletBalances[wallet],
        oldBalance: parseInt(balance.free) / 10 ** 18
      };
      return api.tx.balances.transfer(wallet, bigDecimal.multiply(10 ** 18, (reward_amount)));
    }));

    const batchTransaction = api.tx.utility.batch(txs);

    const blockHash = await new Promise((resolve, reject) => {
      batchTransaction.signAndSend(treasury, ({ status }) => {
        if (status.isFinalized) {
          resolve(status.asFinalized.toHex());
        }
      });
    });

    // Fetch new balance of wallets and store in mapping object
    await Promise.all(wallets.map(wallet => wallet.account_id).map(async wallet => {
      const { data: balance } = await api.query.system.account(wallet);
      mappedUsersWithWalletBalances[wallet] = {
        ...mappedUsersWithWalletBalances[wallet],
        newBalance: parseInt(balance.free) / 10 ** 18
      }
    }));

    let airdropActivityId;

    db.query(
      adminQueries.insertAirdropActivity,
      (err, result) => {
        if (err) {
          return res.status(200).send({
            success: false,
            msg: 'Unable to create airdrop activity record',
            error: err,
          });
        }

        airdropActivityId = result[1] && result[1][0] && result[1][0].airdrop_activity_id;

        if (!airdropActivityId) {
          return res.status(200).send({
            success: false,
            msg: 'Airdrop wallets processed but unable to create airdrop activity id in table',
            activityId: airdropActivityId
          })
        }

        // TODO: replace below line Object.keys with variable 'walletAddresses' as both doing same thing
        const mappedAirdropProcessingLogs = Object.keys(mappedUsersWithWalletBalances).map(wallet_address => {
          const { user_name, oldBalance, newBalance } = mappedUsersWithWalletBalances[wallet_address];
          return [airdropActivityId, user_name, wallet_address, oldBalance, newBalance]
        });

        // Insert airdrop processing logs in table
        db.query(
          adminQueries.storeAirdropProcessingLogs,
          [mappedAirdropProcessingLogs],
          (err, _) => {
            if (err) {
              return res.status(200).send({
                success: false,
                msg: 'Airdrop wallets processed but unable to store logs in airdrop processing table',
                error: err,
              });
            }

            db.query(
              adminQueries.updateAirdropCustomerWallet,
              [reward_amount, walletAddresses],
              (err, _) => {
                if (err) {
                  return res.status(200).send({
                    success: false,
                    msg: 'Airdrop wallets and logs processed but unable to update customer wallet table',
                    error: err,
                  });
                }

                const whereClause = `cw.account_id in ('${walletAddresses.join("','")}')`;

                db.query(
                  adminQueries.getAirdropWalletsInfo(whereClause),
                  (err, results) => {
                    if (err) {
                      return res.status(200).send({
                        success: false,
                        msg: 'Airdrop wallets processed successfully but unable to fetch data due to soeme issue. Please search manually for updated data',
                        error: err,
                      });
                    }

                    const mappedResults = results.map(r => {
                      return { ...r, id: uuid() }
                    })

                    return res.status(200).send({
                      success: true,
                      msg: 'Airdrop wallets processed successfully',
                      blockHash: blockHash,
                      updatedResults: mappedResults
                    });
                  }
                );
              }
            );
          }
        );
      }
    );
  } catch (err) {
    return res.status(200).send({
      success: false,
      msg: 'Airdrop wallets processing unsuccessful',
      error: err,
    });
  }
};

exports.getProducts = async (db, req, res) => {
  db.query(
    adminQueries.getProducts,
    (err, products) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: 'Unable to fetch the products',
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: 'Fetched products successfully',
        products: products
      });
    }
  );
}

exports.addProduct = async (db, req, res) => {
  const {
    name,
    description,
    category,
    sellingPrice,
    url
  } = req.body;

  if (!name) {
    return res.status(200).send({
      success: false,
      msg: 'name is required'
    });
  }

  if (!description) {
    return res.status(200).send({
      success: false,
      msg: 'description is required'
    });
  }

  if (!category) {
    return res.status(200).send({
      success: false,
      msg: 'category is required'
    });
  }

  if (!sellingPrice) {
    return res.status(200).send({
      success: false,
      msg: 'sellingPrice is required'
    });
  }

  if (!url) {
    return res.status(200).send({
      success: false,
      msg: 'url is required'
    });
  }

  db.query(
    adminQueries.addProduct,
    [[name, category, description, sellingPrice, JSON.stringify({ url: url })]],
    (err, _) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: 'Unable to add product',
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: 'Added product successfully'
      });
    }
  );
}

exports.getPaymentCardsDetails = async (db, customerDb, req, res) => {
  const { printStatus } = req.query;

  if (!["0", "1"].includes(printStatus)) {
    return res.status(200).send({
      success: false,
      msg: `printStatus can be one of ["0", "1"] only`,
      printStatus: printStatus
    });
  }


  db.query(
    adminQueries.getPaymentCardsDetails,
    [printStatus, 1],
    async (err, cards) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: 'Unable to get payment card details',
          error: err,
        });
      }

      cards = await Promise.all(cards.map(async card => {

        await new Promise((resolve, reject) => {
          customerDb.query(`select first_name, middle_name, last_name, mobile_number from users where user_name = ?`, card.user_name, function (error, results, fields) {
            if (error) return reject(error);


            if (results.length > 0) {
              card.first_name = results[0].first_name;
              card.middle_name = results[0].middle_name;
              card.last_name = results[0].last_name;
              card.mobile_number = results[0].mobile_number;
            }
            resolve()
          });
        });

        return card;
      }))

      return res.status(200).send({
        success: true,
        msg: 'Fetched payment cards details successfully',
        cards: cards
      });
    }
  );
}

exports.approvePaymentCards = async (db, req, res) => {
  const { usernames } = req.body;

  if (!usernames || !Array.isArray(usernames) || !usernames.length) {
    return res.status(400).send({
      success: false,
      msg: "usernames array with at least one username is required",
    });
  }

  db.query(
    adminQueries.approvePaymentCards,
    [usernames],
    (err, _) => {
      if (err) {
        return res.status(200).send({
          success: false,
          msg: 'Unable to approve payment cards',
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: 'Approved payment cards successfully',
      });
    }
  );
}



exports.getBusinessList = async (multicoinDB, req, res) => {


  try {
    let business = await getBusinessPendingApproval(multicoinDB,"PENDING")
    return res.status(200).send({
      success: true,
      msg: 'Fetched  business list successfully',
      business: business,
    });

  }
  catch (e) {
    return res.status(400).send({
      success: false,
      msg: 'Unable to fetch created wallets',
      error: e,
    });

  }

}


exports.registerUser = async (db, kycdb, req, res) => {

  const {
    username,
    firstName,
    middleName,
    lastName,
    password,
    dob,
    gender,
    mobileNumber,
    email,
    country,
    passwordEncrypt
  } = req.body;





  if (!username) {
    return res.status(200).send({
      success: false,
      msg: 'username is required',
    });
  }

  if (!firstName) {
    return res.status(200).send({
      success: false,
      msg: 'firstName is required',
    });
  }

  if (!lastName) {
    return res.status(200).send({
      success: false,
      msg: 'lastName is required',
    });
  }

  if (!password) {
    return res.status(200).send({
      success: false,
      msg: 'password is required',
    });
  }

  if (!dob) {
    return res.status(200).send({
      success: false,
      msg: 'dob is required',
    });
  }

  if (!gender) {
    return res.status(200).send({
      success: false,
      msg: 'gender is required',
    });
  }


  if (!["M", "F"].includes(gender)) {
    return res.status(200).send({
      success: false,
      msg: 'gender can only be one of M or F',
    });
  }

  if (!mobileNumber) {
    return res.status(200).send({
      success: false,
      msg: 'mobileNumber is required',
    });
  }

  if (!email) {
    return res.status(200).send({
      success: false,
      msg: 'email is required',
    });
  }

  if (!email.match(
    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
  )) {
    return res.status(200).send({
      success: false,
      msg: 'email is not valid',
    });
  }



  try {
    let user = await getUserByUsername(db, username);
    console.log("username username", user);

    if (user.length !== 0) {
      return res.status(400).send({
        success: true,
        msg: "This username already taken",
      });
    }
  } catch (e) {
    console.log("errr", e)
    return res.status(400).send({
      success: false,
      msg: "Error in username checking",
    });
  }

  if (mobileNumber) {

    try {
      let mobile = await getUserByPhone(db, mobileNumber);
      console.log("mobileNumber", mobile);

      if (mobile.length !== 0) {
        return res.status(400).send({
          success: true,
          msg: "Mobile number already exist",
        });
      }
    } catch (e) {
      console.log("err", e);
      return res.status(400).send({
        success: false,
        msg: "Error in mobile number checking",
      });
    }
  }

  // check email already exist or not
  if (email) {
    try {
      let user_email = await getUserByEmail(db, email);

      if (user_email.length !== 0) {
        return res.status(400).send({
          success: true,
          msg: "This email already exist",
        });
      }
    } catch (e) {
      console.log("error", e);
      return res.status(400).send({
        success: false,
        msg: "Error in email checking",
      });
    }
  }


  //register

  const user = {
    user_name: username,
    first_name: firstName,
    middle_name: middleName,
    last_name: lastName,
    password: passwordEncrypt,
    age: dob,
    gender: gender,
    mobileNumber,
    email: email,
    country_name: country

  }

  try {

    let inserted = await inserUser(db, user)
    // if data inserted successfully
    if (inserted.affectedRows !== 1) {
      return res.status(200).send({
        success: false,
        msg: 'Unable to register user record',
      });
    }

    console.log("user register done")

    const loginData = encrypt({ userName: `${username}`, password: `${password}` });
    const { data: { data: { token } } } = await axios.post(`${config.authService}/v1/nucoin/auth/login`, loginData);

    const kycAddressData = encrypt({
      address_line1: `NA`, address_line2: `NA`,
      city_town_suburb: "NA",
      state_province: "NA",
      country: "NA",
      post_code: "NA",
      address_type: "NA"
    });
    await axios.post(`${config.kycServices}/v1/nucoin/kyc/store-customer-address-detail`, kycAddressData, { headers: { Authorization: token } });
    console.log('KYC address Info Added!');


    const { data: { mnemonic, address, publicKey } } = await axios.post(`${config.usiWalletService}/v1/bc/wallet/create`);
    console.log("wallet created done")

    const walletData = encrypt({ user_name: `${username}`, accountName: 'AUTOMATED', walletPassword: `${firstName}.${lastName}@`, walletAddress: address, walletPublickey: publicKey, walletType: 'sr25519' });
    await axios.post(`${config.walletService}/v1/nucoin/wallet/store-customer-wallet`, walletData, { headers: { Authorization: token } });

    console.log("wallet save done")

    let kycUser = await getUserKycUsername(kycdb, username);

    if (kycUser.length === 0) {
      await insertKycUser(kycdb, username);
    }
    else {
      await updateKycUser(kycdb, username);
    }
    console.log("user kyc is done")


    const pin = gpc(4);

    let encryptedData = CryptoJS.AES.encrypt(mnemonic, pin).toString();

    const imagePath = fs.readFileSync(path.resolve(__dirname, "../uploads/kycDocuments/file.png"), { encoding: "base64" });

    await axios.post(`${config.walletService}/v1/nucoin/wallet/add-encrypted-wallet`, { wallet: address, privateKey: encryptedData, pin: pin, password: password, imagePath: imagePath }, { headers: { Authorization: token } });

    console.log('User register as store done ');

    return res.status(200).send({
      success: true,
      msg: 'Registered user successfully',
      pinCode: pin
    });
  }
  catch (e) {
    console.log(
      "error", e
    )
    return res.status(200).send({
      success: false,
      msg: 'Unable to register user',
    });
    // console.log(e.response ? e.response.data ? e.response.data : e.response : e);
  }


}








exports.approveKyc = async (db, kycdb, req, res) => {


  if (!req.body.username) {
    return res.status(200).send({
      success: false,
      msg: 'username is required',
    });
  }

  try {
    let user = await getUserByUsername(db, req.body.username);


    if (user.length === 0) {
      return res.status(400).send({
        success: true,
        msg: "This username not exist",
      });
    }
  } catch (e) {
    console.log("errr", e)
    return res.status(400).send({
      success: false,
      msg: "Error in username checking",
    });
  }
  //if user kyc exist then update to 1 if not exist insert and approve kyc

  try {
    let user = await getUserKycUsername(kycdb, req.body.username);

    if (user.length === 0) {
      await insertKycUser(kycdb, req.body.username);
    }
    else {
      console.log("i am in update")
      await updateKycUser(kycdb, req.body.username);
    }

    return res.status(200).send({
      success: true,
      msg: "kyc status update successfully",
    });

  } catch (e) {
    console.log("errr", e)
    return res.status(400).send({
      success: false,
      msg: "Error in username checking in kyc table",
    });
  }

}


exports.approveKycUser = async (db, kycdb, req, res) => {


  if (!req.body.username) {
    return res.status(200).send({
      success: false,
      msg: 'username is required',
    });
  }

  try {
    let user = await getUserByUsername(db, req.body.username);


    if (user.length === 0) {
      return res.status(400).send({
        success: true,
        msg: "This username not exist",
      });
    }
  } catch (e) {
    console.log("errr", e)
    return res.status(400).send({
      success: false,
      msg: "Error in username checking",
    });
  }
  //if user kyc exist then update to 1 if not exist insert and approve kyc

  try {
    let user = await getUserKycUsername(kycdb, req.body.username);

    if (user.length === 0) {
      await insertKycUser(kycdb, req.body.username);
    }
    else {
      console.log("i am in update")
      await updateKycUser(kycdb, req.body.username);
    }

    return res.status(200).send({
      success: true,
      msg: "kyc status update successfully",
    });

  } catch (e) {
    console.log("errr", e)
    return res.status(400).send({
      success: false,
      msg: "Error in username checking in kyc table",
    });
  }

}




exports.getUserPinAndPassword = async (db, blockchainDB, req, res) => {


  if (!req.body.username) {
    return res.status(200).send({
      success: false,
      msg: 'username is required',
    });
  }

  try {
    let user = await getUserByUsername(db, req.body.username);


    if (user.length === 0) {
      return res.status(400).send({
        success: false,
        msg: "This username not exist",
      });
    }
  } catch (e) {
    console.log("errr", e)
    return res.status(400).send({
      success: false,
      msg: "Error in username checking",
    });
  }

  try {
    let userCardPassword = "NA"
    let userCardPin = "NA"
    const customerCard = await commanDbMethods.getCustomerPaymentCard(blockchainDB, req.body.username);


    if (!customerCard) {
      return res.status(400).send({
        success: false,
        msg: "No card exist against this user",
      });
    }

    // get user pin

    let password = customerCard.customer_login_password
    let pin = customerCard.customer_card_pin


    if (customerCard.customer_login_password !== "null" && customerCard.customer_login_password !== "") {

      let cardPassword = CryptoJS.enc.Utf8.stringify(CryptoJS.AES.decrypt(password, config.encryptedPin))
      userCardPassword = cardPassword


    }

    if (customerCard.customer_card_pin !== "null" && customerCard.customer_card_pin !== "") {

      let cardPin = CryptoJS.enc.Utf8.stringify(CryptoJS.AES.decrypt(pin, config.encryptedPin))
      userCardPin = cardPin


    }

    return res.status(200).send({
      success: true,
      msg: "User account detail get successfully",
      userCardPassword: userCardPassword,
      userCardPin: userCardPin

    });







  } catch (e) {
    console.log("errr", e)
    return res.status(400).send({
      success: false,
      msg: "Error in getting user card detail",
    });
  }





}



async function getUserByUsername(db, user_name) {
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from users where user_name = "${user_name}"`,
      function (error, result, fields) {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}


async function getUserByPhone(db, mobile_number) {
  console.log("mobile_number", mobile_number);
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from users where mobile_number = "${mobile_number}"`,
      function (error, result, fields) {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}

async function getUserByEmail(db, email) {
  console.log("email", email);
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from users where email = "${email}"`,
      function (error, result, fields) {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}



async function inserUser(db, user) {
  return new Promise(function (resolve, reject) {
    db.query(
      `INSERT INTO users (user_name, first_name, last_name, email, gender, middle_name, mobile_number, password,isVerified,token,forgot,account_status,country_name,date_of_birth, toggle_buy_coin, toggle_mint_coin, toggle_payment_customer_registration) VALUES (
              '${user.user_name}','${user.first_name}' ,'${user.last_name}', 
              '${user.email}', '${user.gender}', '${user.middle_name}',
              '${user.mobileNumber}', '${user.password}',
              '${1}}',
              '${0}',
              '${false}',
              'Incomplete',
              '${user.country_name}',
              '${user.age}',
              ${0},
              ${0},
              ${1}
          )`,
      function (error, result, fields) {
        if (error) {
          console.log("Error in inserUser", error)

          resolve(error.sqlMessage);
          return;
        }
        resolve(result);
      }
    );
  });
}



async function getUserKycUsername(db, user_name) {
  return new Promise(function (resolve, reject) {
    db.query(
      `select * from ai_kyc_document_validation_progress where user_name = "${user_name}"`,
      function (error, result, fields) {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}



async function insertKycUser(db, username) {
  return new Promise(function (resolve, reject) {
    db.query(
      `INSERT INTO ai_kyc_document_validation_progress (user_name,kyc_status ) VALUES (
              '${username}','${1}}'
             
          )`,
      function (error, result, fields) {
        if (error) {
          console.log("Error in inserUser in kyc", error)

          resolve(error.sqlMessage);
          return;
        }
        resolve(result);
      }
    );
  });
}


async function updateKycUser(db, username) {

  return new Promise(function (resolve, reject) {
    db.query(
      `UPDATE ai_kyc_document_validation_progress set kyc_status="${1}" where user_name = "${username}"`,
      function (error, result, fields) {
        if (error) {
          console.log("Error in update kyc", error)
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}

async function getBusinessPendingApproval(db, status) {
  return new Promise(function (resolve, reject) {
    db.query(
      `SELECT * FROM multicoin_business_verification WHERE status = "${status}" ORDER BY create_time ASC`,
      function (error, result, fields) {
        if (error) {
          console.log("Error in getBusinessPendingApproval", error);
          reject(error);
          return;
        }
        resolve(result);
      }
    );
  });
}
