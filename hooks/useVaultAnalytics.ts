import { useReadContract } from 'wagmi'
import { CONTRACTS } from '@/lib/contracts'
import { formatUnits } from 'viem'

export function useVaultAnalytics(vaultAddress: `0x${string}` | undefined) {
  const totalAcumulatedFunds = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'totalAcumulatedFunds',
  })

  const totalAcumulatedEthFunds = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'totalAcumulatedEthFunds',
  })

  const expectedFundUsdc = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'expectedFundUsdc',
  })

  const ethToUsdcValue = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'calculateEthToUsdc',
    args: totalAcumulatedEthFunds.data ? [totalAcumulatedEthFunds.data] : undefined,
  })

  const totalRaisedUsdc: bigint = 
    (totalAcumulatedFunds.data as bigint || 0n) + 
    (ethToUsdcValue.data as bigint || 0n)

  return {
    totalAcumulatedFunds: totalAcumulatedFunds.data as bigint | undefined,
    totalAcumulatedEthFunds: totalAcumulatedEthFunds.data as bigint | undefined,
    expectedFundUsdc: expectedFundUsdc.data as bigint | undefined,
    totalRaisedUsdc: totalRaisedUsdc,
    isLoading: totalAcumulatedFunds.isLoading || totalAcumulatedEthFunds.isLoading || expectedFundUsdc.isLoading,
  }
}

export function aggregateVaultAnalytics(vaultAnalytics: Array<{
  totalAcumulatedFunds?: bigint
  totalAcumulatedEthFunds?: bigint
  totalRaisedUsdc?: bigint
  expectedFundUsdc?: bigint
  isLoading: boolean
}>) {
  let totalRaisedUsdc = 0
  let totalRaisedEth = 0
  let totalGoal = 0
  let activeCampaigns = 0

  vaultAnalytics.forEach((vault) => {
    if (!vault.isLoading && vault.totalRaisedUsdc !== undefined) {
      totalRaisedUsdc += Number(formatUnits(vault.totalRaisedUsdc, 6))
      activeCampaigns += 1
    }
    if (!vault.isLoading && vault.totalAcumulatedEthFunds !== undefined) {
      totalRaisedEth += Number(formatUnits(vault.totalAcumulatedEthFunds, 18))
    }
    if (!vault.isLoading && vault.expectedFundUsdc !== undefined) {
      totalGoal += Number(formatUnits(vault.expectedFundUsdc, 6))
    }
  })

  const overallProgress = totalGoal > 0 ? (totalRaisedUsdc / totalGoal) * 100 : 0

  return {
    totalRaisedUsdc,
    totalRaisedEth,
    totalGoal,
    activeCampaigns,
    overallProgress: Math.min(overallProgress, 100),
  }
}
