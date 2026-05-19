const queries = require("../services/queries");
const userQueries = require("../services/userQueries");

exports.getAvailableToggles = async (db, req, res) => {
  db.query(
    queries.getAvailableToggles,
    '',
    (err, result) => {
      if (err) {
        return res.status(500).send({
          success: false,
          msg: 'Unable to get available toggles',
          toggles: [],
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: 'Fetched available toggles successfully',
        toggles: result[0]
      });
    }
  );
};

exports.getAvailableCountriesList = async (db, req, res) => {
  db.query(
    queries.getAvailableCountriesList,
    '',
    (err, result) => {
      if (err) {
        return res.status(500).send({
          success: false,
          msg: 'Unable to get available countries',
          countries: [],
          error: err,
        });
      }

      return res.status(200).send({
        success: true,
        msg: 'Fetched available countries successfully',
        countries: result
      });
    }
  );
}

exports.updateUserToggle = async (db, req, res) => {
  const { username, toggleType, toggleValue } = req.body;

  if (!username) {
    return res.status(400).send({
      success: false,
      msg: 'Username is required',
    });
  }

  if (!toggleType) {
    return res.status(400).send({
      success: false,
      msg: 'Toggle type is required',
    });
  }

  if (![0, 1].includes(toggleValue)) {
    return res.status(400).send({
      success: false,
      msg: 'Toggle value is required',
    });
  }


  // First check if user is present
  db.query(
    userQueries.getUserByUsername,
    username,
    (err, user) => {
      if (err) {
        return res.status(500).send({
          success: false,
          msg: 'Unable to find required user. Something went wrong. Please check',
          error: err
        });
      }

      if (!(user && Array.isArray(user))) {
        return res.status(500).send({
          success: false,
          msg: 'Unable to find required user. Something went wrong. Please check',
          error: err
        });
      }

      if (!(user.length > 0)) {
        return res.status(500).send({
          success: false,
          msg: 'Unable to find required user. Something went wrong. Please check',
          error: err
        });
      }

      // If we are here, it means that user with such username exists, so update his/her given opt value
      db.query(
        userQueries.updateToggleByUsername,
        [{ [toggleType]: toggleValue }, username],
        (err, result) => {
          if (err) {
            return res.status(500).send({
              success: false,
              msg: 'Unable to update user toggle',
              error: err
            });
          }

          return res.status(200).send({
            success: true,
            msg: 'Updated toggle successfully',
          })
        }
      )
    }
  );
}

exports.updateAllUsersToggle = async (db, req, res) => {
  const { toggleType, toggleValue } = req.body;

  if (!toggleType) {
    return res.status(400).send({
      success: false,
      msg: 'Toggle type is required',
    });
  }

  if (![0, 1].includes(toggleValue)) {
    return res.status(400).send({
      success: false,
      msg: 'Toggle value is required',
    });
  }

  db.query(
      userQueries.updateAllUsersToggle,
      [{ [toggleType]: toggleValue }],
      (err, _) => {
        if (err) {
          return res.status(500).send({
            success: false,
            msg: 'Unable to update all users toggle',
            error: err
          });
        }

        return res.status(200).send({
          success: true,
          msg: `Updated all users ${toggleType} to ${toggleValue} successfully`,
        })
      }
  );
}

exports.updatePlatformToggle = async (db, req, res) => {
  const { toggleType, toggleValue } = req.body;

  if (!toggleType) {
    return res.status(400).send({
      success: false,
      msg: 'Toggle type is required',
    });
  }

  if (![0, 1].includes(toggleValue)) {
    return res.status(400).send({
      success: false,
      msg: 'Toggle value is required',
    });
  }

  db.query(
    queries.updatePlatformToggle,
    [{ [toggleType]: toggleValue }],
    (err, result) => {
      if (err) {
        return res.status(500).send({
          success: false,
          msg: `Unable to update platform ${toggleType} toggle`,
          error: err
        });
      }

      return res.status(200).send({
        success: true,
        msg: `Updated platform ${toggleType} successfully`,
      })
    }
  )
}

exports.updateCountryToggle = async (db, req, res) => {
  const { country, toggleType, toggleValue } = req.body;

  if (!country) {
    return res.status(400).send({
      success: false,
      msg: 'Country is required',
    });
  }

  if (!toggleType) {
    return res.status(400).send({
      success: false,
      msg: 'Toggle type is required',
    });
  }

  if (![0, 1].includes(toggleValue)) {
    return res.status(400).send({
      success: false,
      msg: 'Toggle value is required',
    });
  }

  db.query(
    queries.updateCountryToggle,
    [{ [toggleType]: toggleValue }, country],
    (err, result) => {
      if (err) {
        return res.status(500).send({
          success: false,
          msg: 'Unable to find update country toggle. Something went wrong. Please check',
          error: err
        });
      }

      return res.status(200).send({
        success: true,
        msg: `Updated ${country} ${toggleType} successfully`
      })
    }
  );
}

exports.updateAllCountriesToggle = async (db, req, res) => {
  const { toggleType, toggleValue } = req.body;

  if (!toggleType) {
    return res.status(400).send({
      success: false,
      msg: 'Toggle type is required',
    });
  }

  if (![0, 1].includes(toggleValue)) {
    return res.status(400).send({
      success: false,
      msg: 'Toggle value is required',
    });
  }

  db.query(
      queries.updateAllCountriesToggle,
      [{ [toggleType]: toggleValue }],
      (err, _) => {
        if (err) {
          return res.status(500).send({
            success: false,
            msg: 'Unable to update all countries toggle. Something went wrong. Please check',
            error: err
          });
        }

        return res.status(200).send({
          success: true,
          msg: `Updated all countries ${toggleType} to ${toggleValue} successfully`,
        })
      }
  );
};
