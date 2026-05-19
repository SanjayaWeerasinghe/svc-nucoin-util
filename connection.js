const { ApiPromise, WsProvider } = require('@polkadot/api');

const { types } = require('./config.json');

const newNucConnection = async (WS_URI) => {

    return new Promise(async (resolve, reject) => {

        const wsProvider = new WsProvider('wss://ws.nucoin.com.au');

        const api = new ApiPromise({
            provider: wsProvider,
        });

        try {
            await api.isReady;
            global.api = api;
            resolve();
        } catch (e) {
            console.log("Connection Failed !")

        }

    })

};

const getNucConnection = () => global.api;

module.exports = { newNucConnection, getNucConnection }