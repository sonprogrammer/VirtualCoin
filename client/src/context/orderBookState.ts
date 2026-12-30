import { atom } from "recoil";

interface OrderBookUnit {
  ask_price: number;
  ask_size: number;
  bid_price: number;
  bid_size: number;
}

export interface OrderBookData {
  type: "orderbook";
  code: string;
  orderbook_units: OrderBookUnit[];
}

export const orderBookMarketState = atom<string | null>({
  key: 'orderBookMarketState',
  default: null
})

export const orderBookState = atom<OrderBookData | null>({
  key: 'orderBookState',
  default: null
})
