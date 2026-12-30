const Hold = require('../Models/holdingModel')

let currentPrice = {}


// *유저 예약 코인 목록 가져오기
const getUserReserveCoins = async(userId) => {
    const holdingOrders = await Hold.findOne({userId})

    if(!holdingOrders) return []

    return holdingOrders.orders.filter(order => order.status === 'PENDING')
        .map(order => order.coinMarket)
}


const setCurrentPrice = (market, price) => {
    currentPrice[market] = price
}

const clearCurrentPrices = () => {
    currentPrice = {}
}

const getCurrentPrice = (market) => {
    return currentPrice[market]
}

module.exports = { setCurrentPrice, clearCurrentPrices, getCurrentPrice }
