const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const dotenv = require("dotenv");
var bodyParser = require("body-parser");
const assert = require("assert");
var db = require("./utils/connection");
const {newNucConnection} = require('./connection')
//var authenticator = require("./controllers/authenticator");
const oAuthService = require("./controllers/accessTokenModel")(db);
const oAuth2Server = require("node-oauth2-server");
const app = express();
// Load config
const stage = process.env.NODE_ENV || "production";

if(stage !== 'k8s') {
  const env = dotenv.config({
    path: `${stage}.env`,
  });
  assert.equal(null, env.error);
}

app.set("env", stage);
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cors());
app.use(helmet());

(async () => {

//   app.get("/", function (req, res) {
//     res.send("node is running");
//   });
    
  const { routes } = require("./routes/routes");
    
  // const routes = require("./routes/routes")(express.Router(), app, authenticator);
  
  //app.post("/generate_token", app.oauth.grant());
  app.oauth = oAuth2Server({
    model: oAuthService,
    grants: ["password"],
    debug: true,
  });
  //const authenticator = require("./controllers/authenticator");
  app.use(app.oauth.errorHandler());
  app.post("/api/generate_oauth2_token", app.oauth.grant());
  
  app.use("/api/", routes);
  
  if (module === require.main) {
    var server = app.listen(process.env.PORT || 8000, function () {
      var port = server.address().port;
      console.log("App listening on port %s", port);
    });
  }

  await newNucConnection(process.env.WS_URI).catch(e => {});

})();

