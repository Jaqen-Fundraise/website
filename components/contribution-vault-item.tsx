'use client'

import { useEffect, useRef } from 'react'
import { useUserContribution } from '@/hooks/useFundraiseVault'
import { useVaultInfo } from '@/hooks/useFundraiseVault'

interface ContributionVaultItemProps {
  vaultAddress: `0x${string}`
  userAddress: `0x${string}`
  onContributionData: (data: {
    hasContribution: boolean
    contributionAmount: bigint
    vaultAddress: string
    projectName: string
    isLoading: boolean
  }) => void
}

export function ContributionVaultItem({ vaultAddress, userAddress, onContributionData }: ContributionVaultItemProps) {
  const { data: contribution, isLoading: contributionLoading } = useUserContribution(vaultAddress, userAddress)
  const vaultInfo = useVaultInfo(vaultAddress)
  const prevDataRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    // Don't send data while we're still loading contribution - prevents false negatives
    if (contributionLoading) {
      return
    }
    
    const contributionAmount = (contribution as bigint | undefined) || 0n
    const hasContribution = contributionAmount > 0n
    const isLoading = vaultInfo.isLoading

    // Create a unique key to check if data has actually changed
    const dataKey = `${hasContribution}-${contributionAmount.toString()}-${vaultInfo.projectName || ''}-${isLoading}`
    
    // Only call onContributionData if the data has actually changed
    if (prevDataRef.current !== dataKey) {
      prevDataRef.current = dataKey
      onContributionData({
        hasContribution,
        contributionAmount,
        vaultAddress,
        projectName: vaultInfo.projectName || '',
        isLoading,
      })
    }
  }, [contribution, contributionLoading, vaultInfo.projectName, vaultInfo.isLoading, vaultAddress, onContributionData])

  // This component doesn't render anything
  return null
}
