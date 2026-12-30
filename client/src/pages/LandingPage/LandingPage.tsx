
import { CSSProperties, useEffect, useState } from 'react'
import { StyledAmount, StyledBtns, StyledCoins, StyledContainer, StyledControl, StyledError, StyledGuestBtn, StyledLoginBtn, StyledLogo, StyledNotice, StyledProfit, StyledQuestion, StyledResult, StyledSkeleton } from './style'
import { GuidComponent } from '../../components/GuidComponent';
import useKakaoLogin from '../../hooks/auth/useKakaoLogin';
import useGetTickers from '../../hooks/useGetTickers';
import { useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';
import { userState } from '../../context/userState';

const COINS = [
  { market: 'KRW-BTC', name: '비트코인', particle: '을' },
  { market: 'KRW-ETH', name: '이더리움', particle: '을' },
  { market: 'KRW-XRP', name: '리플', particle: '을' },
  { market: 'KRW-SOL', name: '솔라나', particle: '를' },
  { market: 'KRW-DOGE', name: '도지코인', particle: '을' },
]

const AMOUNTS = [100000, 300000, 500000, 1000000, 3000000, 5000000, 10000000]

const formatAmount = (amount: number) => `${(amount / 10000).toLocaleString()}만 원`

const LandingPage = () => {
  const [coin, setCoin] = useState(COINS[0])
  const [amountIndex, setAmountIndex] = useState<number>(3)
  const [guestModal, setGuestModal] = useState<boolean>(false)

  const navigate = useNavigate()

  const user = useRecoilValue(userState)


  const { handleKakaoLogin } = useKakaoLogin()
  const { data: tickers, isFetching, refetch } = useGetTickers()

  useEffect(() => {

    if (user?._id) {
      navigate('/browse')
    }
  }, [navigate, user])

  const amount = AMOUNTS[amountIndex]
  const ticker = tickers?.[coin.market]
  const result = ticker && Math.round(amount * ticker.trade_price / ticker.prev_closing_price)
  const profit = result === undefined ? 0 : result - amount

  return (
    <StyledContainer>
      <StyledResult>
        <StyledLogo>
          <span role="img" aria-label="VC 로고" />
          Virtual Coin
        </StyledLogo>

        <div className="result">
          <h1>진짜 시세로 연습하는 코인 모의 투자</h1>
          <StyledQuestion>
            어제 {coin.name}{coin.particle} {formatAmount(amount)}어치 샀다면
          </StyledQuestion>

          <div aria-live="polite">
            {result !== undefined ? (
              <>
                <StyledProfit className={profit > 0 ? 'up' : profit < 0 ? 'down' : ''}>
                  {profit === 0 ? '그대로예요' : (
                    <>
                      <span>{Math.abs(profit).toLocaleString()}원</span>
                      <span>{profit > 0 ? '벌었어요' : '잃었어요'}</span>
                    </>
                  )}
                </StyledProfit>
                <p className="total">
                  {amount.toLocaleString()}원이 지금 <b>{result.toLocaleString()}원</b>이 됐어요.
                </p>
              </>
            ) : isFetching ? (
              <StyledSkeleton>
                <span />
                <span />
                <p className="total">지금 시세를 불러오고 있어요.</p>
              </StyledSkeleton>
            ) : (
              <StyledError>
                <p>시세를 불러오지 못했어요.</p>
                <button type="button" onClick={() => refetch()}>다시 불러오기</button>
              </StyledError>
            )}
          </div>
        </div>

        <StyledNotice>어제 종가와 지금 시세를 비교했어요. 수수료는 뺐어요.</StyledNotice>
      </StyledResult>

      <StyledControl>
        <StyledCoins>
          <legend>어떤 코인을 살까요?</legend>
          <div>
            {COINS.map(item => {
              const price = tickers?.[item.market]
              const rate = price && (price.trade_price / price.prev_closing_price - 1) * 100

              return (
                <label key={item.market}>
                  <input
                    type="radio"
                    name="coin"
                    checked={coin.market === item.market}
                    onChange={() => setCoin(item)}
                  />
                  {item.name}
                  {rate !== undefined && (
                    <em className={rate > 0 ? 'up' : rate < 0 ? 'down' : ''}>
                      {rate > 0 ? '+' : ''}{rate.toFixed(2)}%
                    </em>
                  )}
                </label>
              )
            })}
          </div>
        </StyledCoins>

        <StyledAmount>
          <label htmlFor="amount">
            얼마나 살까요?
            <b>{formatAmount(amount)}</b>
          </label>
          <input
            id="amount"
            type="range"
            min={0}
            max={AMOUNTS.length - 1}
            value={amountIndex}
            aria-valuetext={formatAmount(amount)}
            style={{ '--fill': `${amountIndex / (AMOUNTS.length - 1) * 100}%` } as CSSProperties}
            onChange={(e) => setAmountIndex(Number(e.target.value))}
          />
        </StyledAmount>

        <StyledBtns>
          <StyledGuestBtn onClick={() => setGuestModal(true)} type="button">
            가입 없이 시작하기
          </StyledGuestBtn>

          <StyledLoginBtn onClick={handleKakaoLogin} type="button">
            <svg viewBox="0 0 18 18" aria-hidden="true">
              <path fillRule="evenodd" clipRule="evenodd" d="M9 0.6C4.029 0.6 0 3.713 0 7.552C0 9.94 1.558 12.045 3.932 13.297L2.933 16.945C2.845 17.267 3.213 17.524 3.496 17.337L7.873 14.448C8.243 14.484 8.618 14.505 9 14.505C13.971 14.505 18 11.392 18 7.552C18 3.713 13.971 0.6 9 0.6Z" />
            </svg>
            <span>카카오 로그인</span>
          </StyledLoginBtn>

          <StyledNotice>처음에 1,000만 원을 드려요. 내 돈은 들지 않아요.</StyledNotice>
        </StyledBtns>
      </StyledControl>

      {guestModal && <GuidComponent handleCloseModal={() => setGuestModal(false)} />}
    </StyledContainer>
  )
}

export default LandingPage
