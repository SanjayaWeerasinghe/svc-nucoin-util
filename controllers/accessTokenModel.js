//let userDB;
//let tokenDB;
import userDB from "./auth/userDB";
import tokenDB from "./auth/tokenDB";
module.exports = (injectedUserDB) => {
  console.log("ger");
  // userDB = injectedUserDB;

  return {
    getClient: getClient,
    saveAccessToken: saveAccessToken,
    getUser: getUser,
    grantTypeAllowed: grantTypeAllowed,
    getAccessToken: getAccessToken,
  };
};

function getClient(clientID, clientSecret, cbFunc) {
  const client = {
    clientID,
    clientSecret,
    grants: null,
    redirectUris: null,
  };

  cbFunc(false, client);
}

function grantTypeAllowed(clientID, grantType, cbFunc) {
  cbFunc(false, true);
}

function getUser(username, password, cbFunc) {
  console.log("i am call", username);
  userDB.getUser(username, password, cbFunc);
}

function saveAccessToken(
  accessToken,
  clientID,
  expires,
  user,

  cbFunc
) {
  console.log("i am call 2", accessToken);
  tokenDB.saveAccessToken(
    accessToken,
    user.id,

    cbFunc
  );
}

function getAccessToken(bearerToken, cbFunc) {
  console.log("come here also");
  console.log("i am i nthisss");
  tokenDB.getUserIDFromBearerToken(bearerToken, (userID) => {
    const accessToken = {
      user: {
        id: userID,
      },
      expires: null,
    };
    cbFunc(userID === null, userID === null ? null : accessToken);
  });
}
