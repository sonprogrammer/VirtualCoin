const express = require('express');
const { getAssetData, getAllAssetData } = require('../Controller/assetController');
const authenticateJWT = require('../middleware/authenticateJWT');


const assetRouter = express.Router()

assetRouter.get('/all-user',authenticateJWT ,getAllAssetData)
assetRouter.get('/',authenticateJWT, getAssetData)
module.exports = assetRouter