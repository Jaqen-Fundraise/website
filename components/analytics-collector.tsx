'use client'

import { useEffect, useRef } from 'react'
import { useGetVaultOwner } from '@/hooks/useFundraiseFactory'
import { useVaultAnalytics } from '@/hooks/useVaultAnalytics'

interface AnalyticsCollectorProps {
  vaultAddress: `0x${string}`
  connectedAddress: `0x${string}`
  onAnalytics: (analytics: {
    totalAcumulatedFunds?: bigint
    totalAcumulatedEthFunds?: bigint
    expectedFundUsdc?: bigint
    isLoading: boolean
  }) => void
}

export function AnalyticsCollector({ vaultAddress, connectedAddress, onAnalytics }: AnalyticsCollectorProps) {
  const { data: owner, isLoading: ownerLoading } = useGetVaultOwner(vaultAddress)
  const analytics = useVaultAnalytics(vaultAddress)
  const prevDataRef = useRef<string>('')

  // Check if this vault belongs to the connected user
  const ownerAddress = owner as `0x${string}` | undefined
  const isOwner = ownerAddress && ownerAddress.toLowerCase() === connectedAddress.toLowerCase()

  useEffect(() => {
    // Only send analytics if user is the owner
    if (isOwner && !ownerLoading) {
      // Create a unique key to check if data has actually changed
      const dataKey = `${analytics.totalAcumulatedFunds?.toString() || ''}-${analytics.totalAcumulatedEthFunds?.toString() || ''}-${analytics.expectedFundUsdc?.toString() || ''}-${analytics.isLoading}`
      
      // Only call onAnalytics if the data has actually changed
      if (prevDataRef.current !== dataKey) {
        prevDataRef.current = dataKey
        onAnalytics(analytics)
      }
    }
  }, [isOwner, ownerLoading, analytics, onAnalytics])

  // This component doesn't render anything
  return null
}
