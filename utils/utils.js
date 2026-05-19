const { ApiPromise, WsProvider, Keyring  } = require('@polkadot/api');
const config = require('../config')
const CryptoJS = require('crypto-js')
// const { CYPHER } = require('../config.json');
// const JSEncrypt = require('jsencrypt');
const JSEncrypt = require('node-jsencrypt');
// const Crypto = require('crypto');

const { CERTIFICATE_PUB } = require('../security/certificate');

const jsEncrypt = new JSEncrypt();
jsEncrypt.setPublicKey(CERTIFICATE_PUB);

exports.decrypt = (data, key ) => {
    return CryptoJS.enc.Utf8.stringify(CryptoJS.AES.decrypt(data, key));
}


exports.getMinerFeesStatusString = (minerFeesInteger) => {
  switch (minerFeesInteger) {
    case 0:
      return 'Fees not received';

    case 1:
      return 'Fees received'

    case 2:
      return 'Fees exempted'

    default:
      return 'Fees not received'
  }
}

exports.createAirdropApiTreasury = async treasury_mnemonics => {
  const wsProvider = new WsProvider(config.netUrl);
  const api = new ApiPromise({
    provider: wsProvider,
    types:  {
      "Address": "MultiAddress",
      "LookupSource": "MultiAddress",
      "PeerId": "(Vec<u8>)",
      "CoinInfo": {
        "name": "Vec<u8>",
        "ticker": "Vec<u8>",
        "initial_supply": "u128",
        "total_supply": "u128",
        "decimals": "u8",
        "coin_owner": "AccountId",
        "is_freezed": "bool",
        "fee": "u128"
      }
    }
  });
  try {
    await api.isReadyOrError;
    global.api = api;
    console.log('Blockchain polkadot api connection established....');
  } catch (e) {
    console.log("Blockchain polkadot api connection failed...")
  }
  const keyring = new Keyring({ type: 'sr25519' });
  const treasury = keyring.addFromUri(treasury_mnemonics);

  console.log('Keyring created....');

  return {
    api: api,
    treasury: treasury
  }
};






exports.encrypt = (data) => {
    
 
    if (typeof data === 'object') return { data: jsEncrypt.encrypt(JSON.stringify(data)) };
    else return jsEncrypt.encrypt(data);
}

