/**
 * @vitest-environment jsdom
 */
import type { ReactNode } from "react";
import { act, cleanup, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RecoilRoot } from "recoil";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userState } from "../context/userState";
import axiosInstance from "./auth/useGetRefresh";
import useGetAllTransaction from "./useGetAllTransaction";
import useGetPendingCoins from "./useGetPendingCoins";

vi.mock("./auth/useGetRefresh", () => ({
  default: { get: vi.fn() }
}));

const user = {
  _id: "user-1",
  name: "user",
  isGuest: true,
  availableBalance: 0,
  interestedCoins: [],
  recentCoins: [],
  createdAt: "",
  updatedAt: "",
  __v: 0
};

const order = (status: "PENDING" | "COMPLETED") => ({ _id: "order-1", status });

const cases = [
  {
    name: "useGetPendingCoins",
    hook: useGetPendingCoins as () => unknown,
    pending: [order("PENDING")],
    completed: []
  },
  {
    name: "useGetAllTransaction",
    hook: useGetAllTransaction as () => unknown,
    pending: { allTransaction: { orders: [order("PENDING")] } },
    completed: { allTransaction: { orders: [order("COMPLETED")] } }
  }
];

describe.each(cases)("$name 주문 목록 갱신", ({ hook, pending, completed }) => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  const setup = async () => {
    const queryClient = new QueryClient();
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    const wrapper = ({ children }: { children: ReactNode }) => (
      <RecoilRoot initializeState={({ set }) => set(userState, user)}>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </RecoilRoot>
    );
    renderHook(hook, { wrapper });
    await wait(0);
    return invalidate;
  };

  const wait = (ms: number) => act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

  it("미체결 주문이 있으면 5초마다 조회하고 체결되면 자산을 갱신한 뒤 멈춘다", async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({ data: pending });
    const invalidate = await setup();
    expect(axiosInstance.get).toHaveBeenCalledTimes(1);

    await wait(5000);
    expect(axiosInstance.get).toHaveBeenCalledTimes(2);
    expect(invalidate).not.toHaveBeenCalled();

    vi.mocked(axiosInstance.get).mockResolvedValue({ data: completed });
    await wait(5000);
    expect(axiosInstance.get).toHaveBeenCalledTimes(3);
    expect(invalidate).toHaveBeenCalledTimes(1);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["asset", "user-1"] });

    await wait(20000);
    expect(axiosInstance.get).toHaveBeenCalledTimes(3);
  });

  it("미체결 주문이 없으면 다시 조회하지 않는다", async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({ data: completed });
    await setup();

    await wait(20000);
    expect(axiosInstance.get).toHaveBeenCalledTimes(1);
  });
});
