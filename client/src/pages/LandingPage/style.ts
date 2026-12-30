import styled from "styled-components";
import tw from "twin.macro";

export const StyledContainer = styled.main`
  ${tw`grid w-full bg-zinc-950 text-zinc-100`}
  min-height: 100vh;
  min-height: 100svh;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: 1fr auto;
  word-break: keep-all;

  .up {
    ${tw`text-red-500`}
  }
  .down {
    ${tw`text-blue-400`}
  }
  :focus-visible {
    outline: 2px solid #f4f4f5;
    outline-offset: 3px;
  }

  @media (min-width: 1024px) {
    grid-template-columns: minmax(0, 1.25fr) minmax(400px, 1fr);
    grid-template-rows: 1fr;
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      animation: none !important;
      transition: none !important;
    }
  }
`;

export const StyledLogo = styled.div`
  ${tw`flex items-center gap-2.5 text-lg font-bold`}

  span {
    ${tw`w-9 h-9 bg-red-500`}
    -webkit-mask: url('/alpha.png') center / contain no-repeat;
    mask: url('/alpha.png') center / contain no-repeat;
  }
`;

export const StyledResult = styled.section`
  ${tw`flex flex-col gap-5 px-5 pt-5 pb-5 lg:gap-8 lg:px-16 lg:pt-8 lg:pb-10`}

  .result {
    ${tw`my-auto`}
  }
  h1 {
    ${tw`text-base lg:text-xl font-medium text-zinc-400`}
  }
  .total {
    ${tw`mt-3 lg:mt-5 text-base lg:text-xl`}
    font-variant-numeric: tabular-nums;
  }
`;

export const StyledQuestion = styled.p`
  ${tw`mt-3 font-bold tracking-tight leading-snug`}
  font-size: clamp(22px, 2.7vw, 38px);
`;

export const StyledProfit = styled.p`
  ${tw`mt-4 lg:mt-6 font-bold whitespace-nowrap`}
  font-size: clamp(46px, 14.2vw, 112px);
  line-height: 1.1;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;

  span {
    ${tw`block`}
  }
  @media (min-width: 1024px) {
    font-size: clamp(80px, 7.8vw, 116px);
  }
`;

export const StyledSkeleton = styled.div`
  ${tw`flex flex-col mt-4 lg:mt-6`}
  font-size: clamp(46px, 14.2vw, 112px);

  span {
    ${tw`block bg-zinc-800 rounded-xl animate-pulse`}
    width: 5em;
    height: 0.94em;
    margin-bottom: 0.16em;
  }
  span + span {
    width: 3.6em;
  }
  .total {
    ${tw`text-zinc-400`}
  }
  @media (min-width: 1024px) {
    font-size: clamp(80px, 7.8vw, 116px);
  }
`;

export const StyledError = styled.div`
  ${tw`mt-4 lg:mt-6 flex flex-col items-start gap-4 text-xl`}

  button {
    ${tw`h-12 px-5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-base font-bold transition-colors`}
  }
`;

export const StyledNotice = styled.p`
  ${tw`text-sm text-zinc-400`}
`;

export const StyledControl = styled.section`
  ${tw`flex flex-col justify-center gap-3 bg-zinc-900 rounded-t-3xl px-5 pt-5 pb-5
    lg:gap-7 lg:rounded-none lg:px-12 lg:py-10`}
`;

export const StyledCoins = styled.fieldset`
  ${tw`min-w-0`}

  legend {
    ${tw`sr-only lg:not-sr-only lg:mb-2.5 font-semibold`}
  }
  div {
    ${tw`flex gap-2 overflow-x-auto -mx-5 px-5 py-1 lg:block lg:overflow-visible lg:mx-0 lg:px-0 lg:py-0`}
    scrollbar-width: none;
  }
  label {
    ${tw`relative flex items-center h-11 px-4 rounded-xl bg-zinc-800 text-zinc-400 font-semibold whitespace-nowrap cursor-pointer transition-colors
      hover:text-zinc-100 lg:h-14 lg:-mx-4 lg:bg-transparent`}
  }
  label:has(:checked) {
    ${tw`bg-zinc-100 text-zinc-950 lg:bg-zinc-800 lg:text-zinc-100`}
  }
  label:has(:focus-visible) {
    outline: 2px solid #f4f4f5;
    outline-offset: 2px;
  }
  input {
    ${tw`absolute opacity-0`}
  }
  em {
    ${tw`hidden lg:block ml-auto not-italic font-bold`}
    font-variant-numeric: tabular-nums;
  }
  @media (min-width: 1024px) {
    label {
      font-size: 19px;
    }
  }
`;

export const StyledAmount = styled.div`
  label {
    ${tw`flex items-baseline justify-between font-semibold`}
  }
  b {
    ${tw`text-xl font-bold`}
    font-variant-numeric: tabular-nums;
  }
  input {
    ${tw`block w-full h-11 bg-transparent cursor-pointer appearance-none`}
  }
  input:focus-visible {
    outline-offset: -2px;
  }
  input::-webkit-slider-runnable-track {
    height: 8px;
    border-radius: 4px;
    background: linear-gradient(90deg, #f4f4f5 var(--fill), #3f3f46 var(--fill));
  }
  input::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 28px;
    height: 28px;
    margin-top: -10px;
    border-radius: 50%;
    border: 6px solid #18181b;
    background: #f4f4f5;
    box-shadow: 0 0 0 2px #f4f4f5;
  }
  input::-moz-range-track {
    height: 8px;
    border-radius: 4px;
    background: #3f3f46;
  }
  input::-moz-range-progress {
    height: 8px;
    border-radius: 4px;
    background: #f4f4f5;
  }
  input::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border: 6px solid #18181b;
    background: #f4f4f5;
    box-shadow: 0 0 0 2px #f4f4f5;
  }
`;

export const StyledBtns = styled.div`
  ${tw`flex flex-col gap-2.5`}

  p {
    ${tw`text-center mt-1`}
  }
`;

const ButtonBase = tw.button`
  flex items-center justify-center gap-2 w-full h-14 rounded-xl
  text-base font-bold transition-colors
`;

export const StyledGuestBtn = styled(ButtonBase)`
  ${tw`bg-zinc-100 text-zinc-950 hover:bg-white`}
`;

export const StyledLoginBtn = styled(ButtonBase)`
  background: #fee500;
  color: rgba(0, 0, 0, 0.85);

  svg {
    ${tw`w-5 h-5`}
    fill: #000000;
  }
`;
