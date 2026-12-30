const axios = require('axios')
const { toTicker, getAllTickers } = require('../utils/getTradePrice')

const getRestCoinsTicker = async(req, res) => {
    const savedTickers = getAllTickers()

    if(savedTickers){
        return res.status(200).json(savedTickers)
    }

    try {
        const tickerResponse = await axios.get('https://api.upbit.com/v1/ticker/all?quote_currencies=KRW', { timeout: 5000 })

        const tickerMap = tickerResponse.data.reduce((acc, cur) => {
            acc[cur.market] = toTicker(cur)
            return acc
        },{})
        res.status(200).json(tickerMap)

    } catch (error) {
        // console.log('error', error)
        res.status(500).json({message:'internal server error'})
    }
}

module.exports = getRestCoinsTicker