'use client'

import { useEffect, useRef } from 'react'
import { useGetVaultOwner } from '@/hooks/useFundraiseFactory'
import { useVaultAnalytics } from '@/hooks/useVaultAnalytics'
import { MyCampaignCard } from './my-campaign-card'

interface VaultWithAnalyticsProps {
  vaultAddress: `0x${string}`
  connectedAddress: `0x${string}`
  onVaultData: (data: {
    isOwner: boolean
    totalAcumulatedFunds?: bigint
    totalAcumulatedEthFunds?: bigint
    totalRaisedUsdc?: bigint
    expectedFundUsdc?: bigint
    isLoading: boolean
  }) => void
}

export function VaultWithAnalytics({ vaultAddress, connectedAddress, onVaultData }: VaultWithAnalyticsProps) {
  const { data: owner, isLoading: ownerLoading } = useGetVaultOwner(vaultAddress)
  const analytics = useVaultAnalytics(vaultAddress)
  const prevDataRef = useRef<string | undefined>(undefined)

  const ownerAddress = owner as `0x${string}` | undefined
  const isOwner = !ownerLoading && ownerAddress && ownerAddress.toLowerCase() === connectedAddress.toLowerCase()

  useEffect(() => {
    // Don't send data while we're still checking ownership - this prevents false negatives
    // where we report isOwner: false before the owner data has loaded
    if (ownerLoading) {
      return
    }
    
    const isLoadingState = analytics.isLoading
    
    // Create a unique key to check if data has actually changed
    const dataKey = `${isOwner}-${analytics.totalAcumulatedFunds?.toString() || ''}-${analytics.totalAcumulatedEthFunds?.toString() || ''}-${analytics.totalRaisedUsdc?.toString() || ''}-${analytics.expectedFundUsdc?.toString() || ''}-${isLoadingState}`
    
    // Only call onVaultData if the data has actually changed
    if (prevDataRef.current !== dataKey) {
      prevDataRef.current = dataKey
      onVaultData({
        isOwner: !!isOwner,
        totalAcumulatedFunds: analytics.totalAcumulatedFunds,
        totalAcumulatedEthFunds: analytics.totalAcumulatedEthFunds,
        totalRaisedUsdc: analytics.totalRaisedUsdc,
        expectedFundUsdc: analytics.expectedFundUsdc,
        isLoading: isLoadingState,
      })
    }
  }, [isOwner, analytics.totalAcumulatedFunds, analytics.totalAcumulatedEthFunds, analytics.totalRaisedUsdc, analytics.expectedFundUsdc, ownerLoading, analytics.isLoading, onVaultData])

  if (!isOwner) {
    return null
  }

  return <MyCampaignCard vaultAddress={vaultAddress} />
}
