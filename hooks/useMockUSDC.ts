import { useWriteContract, useWaitForTransactionReceipt, useReadContract, useAccount } from 'wagmi'
import { CONTRACTS } from '@/lib/contracts'
import { parseUnits } from 'viem'

export function useMintMockUSDC() {
  const { address } = useAccount()
  const { writeContract, data: hash, ...rest } = useWriteContract()

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash })

  const mintTokens = (amount: string) => {
    if (!address) return

    // Convert amount to USDC decimals (6 decimals)
    const amountInWei = parseUnits(amount, 6)

    writeContract({
      address: CONTRACTS.MockUSDC.address,
      abi: CONTRACTS.MockUSDC.abi,
      functionName: 'mint',
      args: [address, amountInWei],
    })
  }

  return {
    mintTokens,
    hash,
    isConfirming,
    isConfirmed,
    isPending: rest.isPending,
  }
}

export function useUSDCBalance() {
  const { address } = useAccount()

  return useReadContract({
    address: CONTRACTS.MockUSDC.address,
    abi: CONTRACTS.MockUSDC.abi,
    functionName: 'balanceOf',
    args: [address as `0x${string}`],
    query: {
      enabled: !!address,
    },
  })
}
