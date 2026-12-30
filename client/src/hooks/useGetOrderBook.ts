import { useEffect, useMemo } from "react";
import { useRecoilValue, useSetRecoilState } from "recoil";
import { CoinPrice } from "../context/CoinPrice";
import { orderBookMarketState, orderBookState } from "../context/orderBookState";

export interface OrderBook {
  bids: Array<{ changeRate: number; price: number; quantity: number }>;
  asks: Array<{ changeRate: number; price: number; quantity: number }>;
}

const useGetOrderBook = (market: string) => {
  const setOrderBookMarket = useSetRecoilState(orderBookMarketState)
  const data = useRecoilValue(orderBookState)
  const prevClosingPrice = useRecoilValue(CoinPrice)[market]?.prev_closing_price

  useEffect(() => {
    if (!market) return

    setOrderBookMarket(market)

    return () => setOrderBookMarket(null)
  }, [market, setOrderBookMarket])

  const orderBook = useMemo<OrderBook | null>(() => {
    if (!prevClosingPrice || data?.code !== market) return null

    const getChangeRate = (price: number) => ((price - prevClosingPrice) / prevClosingPrice) * 100

    return {
      bids: data.orderbook_units.map((unit) => ({
        price: unit.bid_price,
        quantity: unit.bid_size,
        changeRate: getChangeRate(unit.bid_price)
      })),
      asks: data.orderbook_units.map((unit) => ({
        price: unit.ask_price,
        quantity: unit.ask_size,
        changeRate: getChangeRate(unit.ask_price)
      }))
    }
  }, [data, market, prevClosingPrice])

  return { orderBook };
};

export default useGetOrderBook;
