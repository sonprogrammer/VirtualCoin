
import { Suspense } from 'react'
import { NavbarComponent } from '../../components/NavbarComponent'
import { Outlet } from 'react-router-dom'
import { StyledContaier, StyledNavbarWrapper, StyledOutletWrapper } from './style'
import useWebSocket from '../../hooks/useWebSocket'



const LayoutPage = () => {
  useWebSocket()
  return (
    <StyledContaier className='전체최종 bg-zinc-950'>

      <StyledNavbarWrapper className='nabarwrapper'>
        <NavbarComponent />
      </StyledNavbarWrapper>

      <StyledOutletWrapper className='outlet'>
        <Suspense fallback={
          <div className="flex justify-center items-center h-full">
            <div className="w-12 h-12 border-4 border-zinc-800 border-t-red-500 rounded-full animate-spin" />
          </div>
        }>
          <Outlet />
        </Suspense>
      </StyledOutletWrapper>

    </StyledContaier>
  )
}

export default LayoutPage
