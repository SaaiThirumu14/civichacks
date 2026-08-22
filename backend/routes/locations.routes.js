const express = require('express');
const router = express.Router();
const statesData = require('../data/india_states_districts.json');
const languagesData = require('../data/languages.json');

router.get('/states-districts', (req, res) => {
  res.json(statesData);
});

router.get('/languages', (req, res) => {
  res.json(languagesData);
});

module.exports = router;
