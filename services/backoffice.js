module.exports = {
  GET_BACKOFFICE_EMPLOYEE_BY_USERNAME: `
    select
      back_office_employee_user_name,
      back_office_token_value,
      password
    from back_office_employee_user
    where back_office_employee_user_name = ?;
  `,
  GET_EMPLOYEE_INFO: `
    select
      boeu.back_office_employee_user_name,
      boa.back_office_panel_id
    from
      back_office_employee_user boeu
      join back_office_authorisation boa
      on boeu.back_office_employee_user_name = boa.back_office_employee_user_name
    where boeu.back_office_token_value = ? or boeu.back_office_employee_user_name = ?;
  `,
  POST_EMPLOYEE_ACTIVITY: `
    insert into back_office_employee_user_activity (
      back_office_employee_user_name,
      user_name,
      back_office_panel_id,
      back_office_activity_description
    ) values (
      ?,
      ?,
      ?,
      ?
    );
  `,
  POST_LEDGER_X_ACTIVITY: `
    insert into back_office_bulk_kyc_ledgerx (
      user_name,
      email,
      nucoin_kyc_status,
      ledgerx_response,
      response_status,
      session_id
    ) values (
      ?,
      ?,
      ?,
      ?,
      ?,
      ?
    );
  `,
};