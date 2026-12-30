import { useQuery, useQueryClient } from "@tanstack/react-query"
import axiosInstance from "./auth/useGetRefresh";
import { useRecoilValue } from "recoil";
import { userState } from "../context/userState";



export interface PendingOrder {
  _id: string;
  coinKName: string;
  coinMarket: string;
  orderPrice: number;
  orderQuantity: number;
  orderTime: string;
  status: string;
  type: 'BUY' | 'SELL';
  completedTime?: string; 
}

const getPendingCoins = async():Promise<PendingOrder[]> => {
    const res = await axiosInstance.get<PendingOrder[]>(`/holding/pending/`)
    return res.data
}


const useGetPendingCoins = () => {
    const user = useRecoilValue(userState)
    const queryClient = useQueryClient()
    const queryKey = ['pendingCoins', user?._id]

    return useQuery({
        queryKey,
        queryFn: async () => {
            const prev = queryClient.getQueryData<PendingOrder[]>(queryKey)
            const orders = await getPendingCoins()

            if (prev?.some(prevOrder => !orders.some(order => order._id === prevOrder._id))) {
                queryClient.invalidateQueries({ queryKey: ['asset', user?._id] })
            }

            return orders
        },
        enabled: !!user && !!user._id,
        refetchInterval: (query) => query.state.data?.length ? 5000 : false
    })
}

export default useGetPendingCoins