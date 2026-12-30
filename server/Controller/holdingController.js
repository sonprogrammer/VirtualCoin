const Hold = require("../Models/holdingModel");
const Asset = require("../Models/assetModel")
const { getCurrentPrice } = require("../utils/getTradePrice");
const Transaction = require("../Models/transactionModel");


const isPositive = (value) => Number.isFinite(value) && value > 0

const getCoinAmount = (asset, market) => asset?.coins.find(c => c.market === market)?.amount ?? 0

const hasEnough = (owned, amount) => owned - amount > -1e-8

const retryOnConflict = async(task) => {
  while(true){
    try {
      return await task()
    } catch (error) {
      if(error.name !== 'VersionError') throw error
    }
  }
}


// *실시간 가격체크 후 체결
const checkOrder = async(userId, order) => {
  const currentPrice = getCurrentPrice(order.coinMarket)

  if(!currentPrice) {
    return
  }

  // *매수 - 지정가가 현재가격보다 같거나 클 때
  if(order.type === 'BUY' && currentPrice <= order.orderPrice){
    await processOrder(userId, order)
  }

  // *매도 - 지정가가 현재가격보다 같거나 작을 때
  if(order.type === 'SELL' && currentPrice >= order.orderPrice){
    await processOrder(userId, order)
  }
}



// * 주문처리
const processOrder = async(userId, order) => {
  const { coinMarket: market, orderPrice, orderQuantity: amount, type } = order

  try {
    const asset = await Asset.findOne({userId})

    if(type === 'SELL' && !hasEnough(getCoinAmount(asset, market), amount)){
      return
    }

    const claimed = await Hold.updateOne(
      { userId, orders: { $elemMatch: { _id: order._id, status: 'PENDING' } } },
      { $set: { 'orders.$.status': 'COMPLETED', 'orders.$.completedTime': new Date() } }
    )

    if(claimed.modifiedCount === 0){
      return
    }

    const isApplied = await retryOnConflict(async() => {
      let userAsset = await Asset.findOne({userId})

      if(type === 'BUY'){
        if(!userAsset){
          userAsset = new Asset({
            userId,
            coins: [{
              market,
              name: order.coinKName,
              amount,
              avgBuyPrice: orderPrice,
            
            }]
          })
          await userAsset.save()

        }else{
          const isAlreadyCheck = userAsset.coins.findIndex(c => c.market === market)
          if(isAlreadyCheck === -1){
            userAsset.coins.push({
              market,
              name: order.coinKName,
              amount,
              avgBuyPrice: orderPrice
            })
          }else{
            const isAlreadyIn = userAsset.coins[isAlreadyCheck]
            isAlreadyIn.avgBuyPrice = (((isAlreadyIn.avgBuyPrice * isAlreadyIn.amount) + (orderPrice*amount)) / (amount+isAlreadyIn.amount))
            isAlreadyIn.amount += amount
          }
          await userAsset.save()

        }
      }else if(type === 'SELL'){
        if(!hasEnough(getCoinAmount(userAsset, market), amount)) return false

        const coinIndex = userAsset.coins.findIndex(c => c.market === market)
        //*코인량 감소
        userAsset.coins[coinIndex].amount -= amount
        //*현금 추가
        const getCash = amount * orderPrice
        userAsset.cash = (userAsset.cash || 0) + getCash

        await userAsset.save()

      }
    })

    if(isApplied === false){
      await Hold.updateOne(
        { userId, 'orders._id': order._id },
        { $set: { 'orders.$.status': 'PENDING', 'orders.$.completedTime': null } }
      )
      return
    }

    // *거래내역 모델에 추가
    const newTransaction = {
      market,
      type,
      amount,
      price: orderPrice,
      kName: order.coinKName,
      orderTime: order.orderTime,
      completedTime: new Date()
    }

    await Transaction.updateOne(
      { userId },
      { $push: { coins: { $each: [newTransaction], $position: 0 } } },
      { upsert: true }
    )

  } catch (error) {
    console.error('errorro', error)
  }
}


// * 미체결 코인 실시간 검사
const realTimeCheckOrder = async() => {
  try {
    const allOrders = await Hold.find({ 'orders.status': 'PENDING' })

    for(const holdingOrders of allOrders){
      for(const order of holdingOrders.orders){
        if(order.status === 'PENDING'){
          await checkOrder(holdingOrders.userId, order)
        }
      }
    }
  } catch (error) {
    console.error('realtime error', error)
  }

  setTimeout(realTimeCheckOrder, 5000)
}
realTimeCheckOrder()


// *매수 예약
const postBuyReserve = async (req, res) => {
  const userId = req.user?.id

  if(!userId){
    return res.status(401).json({message: 'login required'})
  }
  
  try {
    const { amount, avgBuyPrice, name } = req.body;

    if(!isPositive(amount) || !isPositive(avgBuyPrice)){
      return res.status(400).json({message: 'invalid order'})
    }

    const market = req.params.coinId;
    const totalCost = amount * avgBuyPrice

    const failMessage = await retryOnConflict(async() => {
      const userAsset = await Asset.findOne({userId})

      if(!userAsset) return 'user Not found'
      if(userAsset.cash < totalCost) return 'no money'

      userAsset.cash -= totalCost
      await userAsset.save()
    })

    if(failMessage){
      return res.status(404).json({message: failMessage})
    }

    let reserve = await Hold.findOne({ userId }).populate("userId");

    if (!reserve) {
      reserve = new Hold({ userId, orders: [] });
    }

    reserve.orders.push({
      userId,
      coinMarket: market,
      coinKName: name,
      type: "BUY",
      orderQuantity: amount,
      orderPrice: avgBuyPrice,
      orderTime: new Date(),
      status: "PENDING"
    });


    await reserve.save();

    await checkOrder(userId, reserve.orders.at(-1))
    
    return res.status(200).json({ message: "successful", reserve });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "internal server error" });
  }
};

// *매도 예약
const postSellReserve = async (req, res) => {
  const userId = req.user?.id

  if(!userId){
    return res.status(401).json({message: 'login required'})
  }
  
  try {
    const { name, amount, avgSellPrice } = req.body;

    if(!isPositive(amount) || !isPositive(avgSellPrice)){
      return res.status(400).json({message: 'invalid order'})
    }

    const market = req.params.coinId;

    let reserve = await Hold.findOne({ userId }).populate('userId')
    
    if (!reserve) {
      reserve = new Hold({ userId, orders: [] });
    }

    const asset = await Asset.findOne({userId})
    const reservedAmount = reserve.orders
      .filter(order => order.status === 'PENDING' && order.type === 'SELL' && order.coinMarket === market)
      .reduce((acc, order) => acc + order.orderQuantity, 0)

    if(!hasEnough(getCoinAmount(asset, market) - reservedAmount, amount)){
      return res.status(400).json({message: 'not enough coin'})
    }

    reserve.orders.push({
        userId,
        coinMarket: market,
        coinKName: name,
        type: "SELL",
        orderQuantity: amount,
        orderPrice: avgSellPrice,
        orderTime: new Date(),
        status: "PENDING"
      });

      await reserve.save();

      await checkOrder(userId, reserve.orders.at(-1));

      return res.status(200).json({message: 'success', reserve})
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "internal server error" });
  }
};

// *미체결 내역 가져오기 
const getPendingCoins = async(req, res) => {
  const userId = req.user?.id
  if(!userId){ 
    return res.status(401).json({message: 'login rquired'})
  }
  
  try {

      const pending = await Hold.findOne({userId})

      if(!pending){
          return res.status(404).json({message: 'there is no pendingCoins'})
      }

      const pendingCoins = pending.orders.filter(order => order.status === 'PENDING')

      return res.status(200).json(pendingCoins)


      
  } catch (error) {
      console.error(error)
      return res.status(500).json({message: 'internal server error'})
  }
}


// *미체결 내역 주문 취소
const postDeleteOrder = async(req, res) => {
  const userId = req.user?.id
  if(!userId){
    return res.status(401).json({message: 'login required'})
  }
    try {
      const { orderId } = req.body

      if (!Array.isArray(orderId)) {
        return res.status(400).json({ message: "orderId must be an array" });
    }
      
      const pending = await Hold.findOneAndUpdate(
        { userId },
        { $pull: { orders: { _id: { $in: orderId }, status: 'PENDING' } } }
      )

      if(!pending){
        return res.status(404).json({message: 'there is nno pending coins'})
      }

      const orderIds = new Set(orderId.map(id => id.toString()))

      const deleteOrders = pending.orders.filter(order => order.status === 'PENDING' && orderIds.has(order._id.toString()))

      const deleteBuyOrders = deleteOrders.filter(order => order.type === 'BUY')

      const refund = deleteBuyOrders.reduce((acc, order) => {
        return acc + order.orderPrice * order.orderQuantity
      }, 0)

      await retryOnConflict(async() => {
        const userAsset = await Asset.findOne({userId})
        userAsset.cash += refund
        await userAsset.save()
      })

      return res.status(200).json({message: 'success'})
      
    } catch (error) {
      // console.log(error)
      return res.status(500).json({message: 'internal server errro'})
    }

}


// * 코인 거래내역 다 가져오기 - 체결이든 미체결이든 -> 디테일페이지내 예약확인에서 확인
const getTransactionCoins = async(req, res) => {
  const userId = req.user?.id
  if(!userId){
    return res.status(401).json({message: 'login required'})
  }
  
    try {

      const allTransaction = await Hold.findOne({userId})

      if(!allTransaction){
        return res.status(404).json({message: 'there is any transaction'})
      }

      return res.status(200).json({message:'succes',allTransaction})
      
    } catch (error) {
      // console.log(error)
      return res.status(500).json({message: 'internal server error'})
    }
}

module.exports = { postBuyReserve, postSellReserve, getPendingCoins, postDeleteOrder, getTransactionCoins };

