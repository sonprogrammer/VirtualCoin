const Hold = require('../Models/holdingModel')

let tickers = {}
let marketCount = 0


// *유저 예약 코인 목록 가져오기
const getUserReserveCoins = async(userId) => {
    const holdingOrders = await Hold.findOne({userId})

    if(!holdingOrders) return []

    return holdingOrders.orders.filter(order => order.status === 'PENDING')
        .map(order => order.coinMarket)
}


const toTicker = (data) => ({
    trade_price: data.trade_price,
    change_rate: data.signed_change_rate, // 전일 대비 등락율
    acc_price: data.acc_trade_price_24h, // 24시간 거래대금
    change_price: data.signed_change_price, // 전일 대비 등락폭
    trade_volume: data.acc_trade_volume_24h,
    high_price: data.high_price,
    low_price: data.low_price,
    prev_closing_price: data.prev_closing_price,
    timestamp: data.timestamp //최신 시간 현재가 정보가 반영된 시각 
})

const setMarketCount = (count) => {
    marketCount = count
}

const setTicker = (market, data) => {
    tickers[market] = toTicker(data)
}

const clearTickers = () => {
    tickers = {}
}

const getAllTickers = () => {
    const isReady = marketCount > 0 && Object.keys(tickers).length >= marketCount

    return isReady ? tickers : null
}

const getCurrentPrice = (market) => {
    return tickers[market]?.trade_price
}

module.exports = { toTicker, setMarketCount, setTicker, clearTickers, getAllTickers, getCurrentPrice }
