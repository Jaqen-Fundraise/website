'use client'

import { useGetVaultOwner } from '@/hooks/useFundraiseFactory'
import { MyCampaignCard } from './my-campaign-card'

interface MyVaultItemProps {
  vaultAddress: `0x${string}`
  connectedAddress: `0x${string}`
}

export function MyVaultItem({ vaultAddress, connectedAddress }: MyVaultItemProps) {
  const { data: owner, isLoading } = useGetVaultOwner(vaultAddress)

  // Don't render if loading or if owner doesn't match connected address
  if (isLoading) {
    return null
  }

  const ownerAddress = owner as `0x${string}` | undefined
  if (!ownerAddress || ownerAddress.toLowerCase() !== connectedAddress.toLowerCase()) {
    return null
  }

  // If the owner matches, render the campaign card
  return <MyCampaignCard vaultAddress={vaultAddress} />
}
