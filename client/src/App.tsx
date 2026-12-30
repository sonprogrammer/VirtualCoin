import { lazy } from "react"
import { Route, Routes } from "react-router-dom"
import { KakaoCallbackPage } from "./pages/KakaoCallback"
import { LandingPage } from "./pages/LandingPage"
import { LayoutPage } from "./pages/LayoutPage"
import { MainPage } from "./pages/MainPage"
import { NotfoundPage } from "./pages/NotfoundPage"
import ProtectNoUser from "./utils/ProtectNoUser"
import 'react-toastify/dist/ReactToastify.css';
import { KakaoInitializer } from "./components/KakaoLogin";
import { LoginCheck } from "./components/LoginCheck";
import { useAxiosInterceptor } from "./hooks/auth/useGetRefresh";
import { useInitializeAuth } from "./hooks/auth/useInitializeAuth";

const AssetPage = lazy(() => import("./pages/AssetPage/AssetPage"))
const CoinDetailPage = lazy(() => import("./pages/CoinDetailPage/CoinDetailPage"))
const RankingPage = lazy(() => import("./pages/RankingPage/RankingPage"))





function App() {
  useAxiosInterceptor()
  const { isLoading } = useInitializeAuth()

  if (isLoading) {
    return (
      <LoginCheck />
    )
  }

  return (
    <>
      <KakaoInitializer />
      <Routes>
        <Route path="/" element={
          <LandingPage />
        } />
        <Route path="/callback" element={<KakaoCallbackPage />} />
        <Route element={
          <LayoutPage />
        }>
          <Route path="/browse" element={
            <ProtectNoUser>
              <MainPage />
            </ProtectNoUser>
          }
          />
          <Route path="/coin/:coinEName" element={
            <ProtectNoUser>
              <CoinDetailPage />
            </ProtectNoUser>
          } />
          <Route path="/asset" element={
            <ProtectNoUser>
              <AssetPage />
            </ProtectNoUser>
          } />
          <Route path="/rank" element={
            <ProtectNoUser>
              <RankingPage />
            </ProtectNoUser>
          } />

          <Route path="*" element={
            <NotfoundPage />
          } />
        </Route>
      </Routes>

    </>
  )
}

export default App
