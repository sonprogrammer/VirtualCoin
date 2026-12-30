import { useQuery, useQueryClient } from "@tanstack/react-query"
import axiosInstance from "./auth/useGetRefresh";
import { useRecoilValue } from "recoil";
import { userState } from "../context/userState";


export interface Order {
  _id: string;
  coinKName: string;
  coinMarket: string;
  orderPrice: number;
  orderQuantity: number;
  orderTime: string;
  completedTime: string;
  status: 'PENDING' | 'COMPLETED';
  type: 'BUY' | 'SELL';
}

export interface AllTransactionResponse {
  message: string;
  allTransaction: {
    createdAt: string;
    updatedAt: string;
    userId: string;
    orders: Order[]; 
    _id: string;
    __v: number;
  };
}

const getTransaction = async(): Promise<AllTransactionResponse> => {
    const res = await axiosInstance.get<AllTransactionResponse>(`/holding/all-transaction`)
    return res.data
}

const countOrders = (data: AllTransactionResponse | undefined, status: Order['status']) =>
    data?.allTransaction.orders.filter(order => order.status === status).length ?? 0

const useGetAllTransaction = () => {
  const user = useRecoilValue(userState)
  const queryClient = useQueryClient()
  const queryKey = ['allTransaction', user?._id]

    return useQuery({
        queryKey,
        queryFn: async () => {
            const prev = queryClient.getQueryData<AllTransactionResponse>(queryKey)
            const data = await getTransaction()

            if (prev && countOrders(data, 'COMPLETED') > countOrders(prev, 'COMPLETED')) {
                queryClient.invalidateQueries({ queryKey: ['asset', user?._id] })
            }

            return data
        },
        enabled: !!user && !!user._id,
        refetchInterval: (query) => countOrders(query.state.data, 'PENDING') ? 5000 : false
    })
}

export default useGetAllTransaction