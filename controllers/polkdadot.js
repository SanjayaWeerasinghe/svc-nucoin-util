const {signatureVerify} = require("@polkadot/util-crypto");
const { stringToU8a, u8aToHex} = require("@polkadot/util");
const { ApiPromise, WsProvider, Keyring } = require('@polkadot/api');

exports.generateSignature = async (req, res) => {
  const {
    mnemonicCode,
    address,
    usi
  } = req.body;

  if (!mnemonicCode) {
    return res.status(400).send({
      success: false,
      msg: 'mnemonicCode is required'
    })
  }

  if (!address) {
    return res.status(400).send({
      success: false,
      msg: 'address is required'
    })
  }

  if (!usi) {
    return res.status(400).send({
      success: false,
      msg: 'usi is required'
    })
  }

  try {
    let mnemonic_code1 = null;
    if (mnemonicCode.includes('{"string":"')) {
        mnemonic_code1 = mnemonicCode.substring(
        mnemonicCode.indexOf('"') + 10,
        mnemonicCode.lastIndexOf('"')
      )
    } else {
      mnemonic_code1 = mnemonicCode
    }

    // const provider = new WsProvider('wss://wss.nucoin.com.au');

    // let api = await ApiPromise.create({
    //   provider, types: {
    //     "Address": "AccountId",
    //     "LookupSource": "AccountId",
    //     "PeerId": "(Vec<u8>)"
    //   }
    // });

    // await api.isReady;

    const keyring = new Keyring({
      type: 'sr25519',
      // ss58Format: 16,
    });


    const alice = keyring.addFromUri(mnemonic_code1);

    if (alice.address != address) {
      // return false;
      return res.status(400).send({
        success: false,
        msg: "Address not matching"
      })
    }
    const message = stringToU8a(JSON.stringify({ usiCount: usi, accountId: address }));
    const signature = alice.sign(message);
    console.log('signature from keyring', signature);
    const hash = u8aToHex(signature);

    const { isValid } = signatureVerify(message, signature, alice.address);
    // alert(isValid);
    if (isValid === true) {
      // return hash;
      return res.status(200).send({
        success: true,
        msg: 'Success',
        hash
      })
    }

    // return false;
    return res.status(200).success({
      success: false,
      msg: 'Failure',
      hash: null
    })
  } catch (e) {
    // return false;
    res.status(500).send({
      success: false,
      msg: 'Unable to generate signature',
      error: e
    })
  }
};

exports.generateWalletAddress = async (req, res) => {
  let { mnemonicCode } = req.body;

  if (!mnemonicCode) {
    return res.status(400).send({
      success: false,
      msg: 'mnemonicCode is required'
    })
  }

  if (typeof mnemonicCode !== 'string') {
    return res.status(400).send({
      success: false,
      msg: 'mnemonicCode must be a string'
    })
  }

  mnemonicCode = mnemonicCode.trim();

  try {
    // const provider = new WsProvider('wss://wss.nucoin.com.au');

    // let api = await ApiPromise.create({
    //   provider, types: {
    //     "Address": "AccountId",
    //     "LookupSource": "AccountId",
    //     "PeerId": "(Vec<u8>)"
    //   }
    // });

    // await api.isReady;

    const keyring = new Keyring({ type: 'sr25519' });

    const alice = keyring.addFromUri(mnemonicCode);

    if (!alice.address) {
      return res.status(200).send({
        success: false,
        msg: 'Unable to generate address',
        address: null
      });
    }

    return res.status(200).send({
      success: true,
      msg: 'Address generated successfully',
      address: alice.address,
    });
  } catch (e) {
    // return false;
    res.status(500).send({
      success: false,
      msg: 'Unable to generate address',
      address: null,
    })
  }
}