'use client'

import { useEffect, useRef } from 'react'
import { useVaultInfo } from '@/hooks/useFundraiseVault'

interface VaultStatsCollectorProps {
  vaultAddress: `0x${string}`
  onStatsData: (data: {
    totalAcumulatedFunds?: bigint
    totalAcumulatedEthFunds?: bigint
    totalRaisedUsdc?: bigint
    expectedFundUsdc?: bigint
    isLoading: boolean
  }) => void
}

export function VaultStatsCollector({ vaultAddress, onStatsData }: VaultStatsCollectorProps) {
  const vaultInfo = useVaultInfo(vaultAddress)
  const prevDataRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    // Create a unique key to check if data has actually changed
    const dataKey = `${vaultInfo.totalAcumulatedFunds?.toString() || ''}-${vaultInfo.totalAcumulatedEthFunds?.toString() || ''}-${vaultInfo.totalRaisedUsdc?.toString() || ''}-${vaultInfo.expectedFundUsdc?.toString() || ''}-${vaultInfo.isLoading}`
    
    // Only call onStatsData if the data has actually changed
    if (prevDataRef.current !== dataKey) {
      prevDataRef.current = dataKey
      onStatsData({
        totalAcumulatedFunds: vaultInfo.totalAcumulatedFunds,
        totalAcumulatedEthFunds: vaultInfo.totalAcumulatedEthFunds,
        totalRaisedUsdc: vaultInfo.totalRaisedUsdc,
        expectedFundUsdc: vaultInfo.expectedFundUsdc,
        isLoading: vaultInfo.isLoading,
      })
    }
  }, [vaultInfo.totalAcumulatedFunds, vaultInfo.totalAcumulatedEthFunds, vaultInfo.totalRaisedUsdc, vaultInfo.expectedFundUsdc, vaultInfo.isLoading, onStatsData])

  // This component doesn't render anything
  return null
}
