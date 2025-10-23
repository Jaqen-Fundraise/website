'use client'

import { useState, useCallback } from 'react'
import { useAccount } from 'wagmi'
import { useGetVaults } from '@/hooks/useFundraiseFactory'
import { ContributionVaultItem } from './contribution-vault-item'
import { ContributionCard } from './contribution-card'
import { formatUnits } from 'viem'

export function MyContributionsList() {
  const { address: connectedAddress } = useAccount()
  const { data: allVaults, isLoading, error } = useGetVaults()

  const vaultAddresses = (allVaults as `0x${string}`[] | undefined) || []

  // Track contribution data from all vaults
  const [contributionData, setContributionData] = useState<Map<string, {
    hasContribution: boolean
    contributionAmount: bigint
    vaultAddress: string
    projectName: string
    isLoading: boolean
  }>>(new Map())

  const handleContributionData = useCallback((vaultAddress: string, data: {
    hasContribution: boolean
    contributionAmount: bigint
    vaultAddress: string
    projectName: string
    isLoading: boolean
  }) => {
    setContributionData(prev => {
      const next = new Map(prev)
      next.set(vaultAddress, data)
      return next
    })
  }, [])

  // Calculate aggregated statistics
  const contributions = Array.from(contributionData.values()).filter(v => v.hasContribution)
  let totalContributedUsdc = 0
  let campaignsCount = 0

  contributions.forEach((contrib) => {
    if (!contrib.isLoading && contrib.contributionAmount > 0n) {
      totalContributedUsdc += Number(formatUnits(contrib.contributionAmount, 6))
      campaignsCount += 1
    }
  })

  const hasLoadedVaults = contributionData.size === vaultAddresses.length && vaultAddresses.length > 0

  if (!connectedAddress) {
    return (
      <div className="bg-white border-2 border-dashed border-[#e3e8ef] rounded-lg p-16 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-orange-100 to-red-100 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-[#0b0e15] mb-2">Connect Your Wallet</h3>
          <p className="text-sm text-[#697586]">Please connect your wallet to view your contributions</p>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#e3e8ef] border-t-[#573bff] rounded-full animate-spin" />
          <p className="text-sm text-[#697586] font-medium">Loading your contributions...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
        <svg className="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="text-base font-semibold text-red-900 mb-2">Error Loading Contributions</h3>
        <p className="text-sm text-red-700">{error.message}</p>
      </div>
    )
  }

  // Show empty state if no contributions after loading
  if (hasLoadedVaults && campaignsCount === 0) {
    return (
      <div className="bg-white border-2 border-dashed border-[#e3e8ef] rounded-lg p-16 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-[#573bff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-[#0b0e15] mb-2">No contributions yet</h3>
          <p className="text-sm text-[#697586] mb-6">Start supporting campaigns to see your contribution history</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-[#0b0e15]">My Contributions</h2>
        <p className="text-sm text-[#697586] mt-1">Track your support across all campaigns</p>
      </div>

      {/* Analytics Dashboard */}
      {hasLoadedVaults && campaignsCount > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-[#e3e8ef] rounded-lg p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-medium text-[#697586]">Total Contributed</p>
                <p className="text-xl font-semibold text-[#0b0e15]">${totalContributedUsdc.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#e3e8ef] rounded-lg p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#573bff] to-[#0E76FD] flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-medium text-[#697586]">Campaigns Supported</p>
                <p className="text-xl font-semibold text-[#0b0e15]">{campaignsCount}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#e3e8ef] rounded-lg p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-medium text-[#697586]">Impact Score</p>
                <p className="text-xl font-semibold text-[#0b0e15]">{campaignsCount * 100}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contribution Items - Hidden collectors */}
      <div className="hidden">
        {vaultAddresses.map((vaultAddress) => (
          <ContributionVaultItem
            key={vaultAddress}
            vaultAddress={vaultAddress}
            userAddress={connectedAddress}
            onContributionData={(data) => handleContributionData(vaultAddress, data)}
          />
        ))}
      </div>

      {/* Contributions Grid */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {contributions.map((contrib) => (
            <ContributionCard
              key={contrib.vaultAddress}
              vaultAddress={contrib.vaultAddress as `0x${string}`}
              contributionAmount={contrib.contributionAmount}
            />
          ))}
        </div>
      )}
    </div>
  )
}
