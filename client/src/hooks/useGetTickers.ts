import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { PriceData } from '../context/CoinPrice'

const getTickers = async(): Promise<Record<string, PriceData>> => {
    const res = await axios.get<Record<string, PriceData>>(`${import.meta.env.VITE_API_URL}/api/coins/tickers`)
    return res.data
}

const useGetTickers = () => {
    return useQuery({
        queryKey: ['tickers'],
        queryFn: getTickers,
        staleTime: 1000 * 60,
        refetchOnWindowFocus: false,
    })
}


export default useGetTickers
