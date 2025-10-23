'use client'

import { useState, useCallback } from 'react'
import { useGetVaults } from '@/hooks/useFundraiseFactory'
import { VaultListItem } from './vault-list-item'
import { VaultDetailPanel } from './vault-detail-panel'
import { VaultStatsCollector } from './vault-stats-collector'
import { formatUnits } from 'viem'

export function VaultList() {
  const [selectedVault, setSelectedVault] = useState<`0x${string}` | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { data: vaults, isLoading, error } = useGetVaults()

  // Track statistics from all vaults
  const [vaultStats, setVaultStats] = useState<Map<string, {
    totalAcumulatedFunds?: bigint
    totalAcumulatedEthFunds?: bigint
    totalRaisedUsdc?: bigint
    expectedFundUsdc?: bigint
    isLoading: boolean
  }>>(new Map())

  const handleStatsData = useCallback((vaultAddress: string, data: {
    totalAcumulatedFunds?: bigint
    totalAcumulatedEthFunds?: bigint
    totalRaisedUsdc?: bigint
    expectedFundUsdc?: bigint
    isLoading: boolean
  }) => {
    setVaultStats(prev => {
      const next = new Map(prev)
      next.set(vaultAddress, data)
      return next
    })
  }, [])

  const handleCardClick = (vaultAddress: `0x${string}`) => {
    setSelectedVault(vaultAddress)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    // Delay clearing selected vault to allow exit animation
    setTimeout(() => setSelectedVault(null), 300)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#e3e8ef] border-t-[#573bff] rounded-full animate-spin" />
          <p className="text-sm text-[#697586] font-medium">Loading campaigns...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-8 text-center">
        <svg className="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="text-base font-semibold text-red-900 mb-2">Error Loading Campaigns</h3>
        <p className="text-sm text-red-700">{error.message}</p>
      </div>
    )
  }

  const vaultAddresses = (vaults as `0x${string}`[] | undefined) || []

  // Calculate aggregated statistics
  let totalRaisedUsdc = 0
  let totalRaisedEth = 0
  let totalCampaigns = 0
  let activeCampaigns = 0

  Array.from(vaultStats.values()).forEach((vault) => {
    if (!vault.isLoading) {
      if (vault.totalRaisedUsdc !== undefined) {
        totalRaisedUsdc += Number(formatUnits(vault.totalRaisedUsdc, 6))
      }
      if (vault.totalAcumulatedEthFunds !== undefined) {
        totalRaisedEth += Number(formatUnits(vault.totalAcumulatedEthFunds, 18))
      }
      // Count all campaigns that have loaded
      totalCampaigns += 1
      
      // Count only active campaigns (not complete)
      // A campaign is complete if it has reached or exceeded 100% of its goal
      if (vault.totalRaisedUsdc !== undefined && vault.expectedFundUsdc !== undefined && vault.expectedFundUsdc > 0n) {
        const percentage = (Number(vault.totalRaisedUsdc) / Number(vault.expectedFundUsdc)) * 100
        if (percentage < 100) {
          activeCampaigns += 1
        }
      } else {
        // If we can't calculate percentage, consider it active
        activeCampaigns += 1
      }
    }
  })

  const hasLoadedStats = vaultStats.size === vaultAddresses.length && vaultAddresses.length > 0

  if (vaultAddresses.length === 0) {
    return (
      <div className="bg-white border-2 border-dashed border-[#e3e8ef] rounded-md p-16 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-purple-100 to-blue-100 rounded-md flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-[#573bff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-[#0b0e15] mb-2">No campaigns yet</h3>
          <p className="text-sm text-[#697586]">Be the first to create a fundraising campaign</p>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Statistics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-[#e3e8ef] rounded-lg p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#573bff] to-[#0E76FD] flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-medium text-[#697586]">Total Raised</p>
              <p className="text-xl font-semibold text-[#0b0e15]">
                {hasLoadedStats ? `$${totalRaisedUsdc.toFixed(2)}` : '$0.00'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${hasLoadedStats ? 'bg-emerald-500' : 'bg-gray-400 animate-pulse'}`}></div>
            <p className="text-xs text-[#697586]">Across all campaigns</p>
          </div>
        </div>

        <div className="bg-white border border-[#e3e8ef] rounded-lg p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-medium text-[#697586]">Active Campaigns</p>
              <p className="text-xl font-semibold text-[#0b0e15]">
                {hasLoadedStats ? activeCampaigns : '0'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${hasLoadedStats ? 'bg-emerald-500' : 'bg-gray-400 animate-pulse'}`}></div>
            <p className="text-xs text-[#697586]">Not yet complete</p>
          </div>
        </div>

        <div className="bg-white border border-[#e3e8ef] rounded-lg p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-medium text-[#697586]">Total Campaigns</p>
              <p className="text-xl font-semibold text-[#0b0e15]">
                {hasLoadedStats ? totalCampaigns : '0'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${hasLoadedStats ? 'bg-orange-500' : 'bg-gray-400 animate-pulse'}`}></div>
            <p className="text-xs text-[#697586]">All campaigns</p>
          </div>
        </div>

        <div className="bg-white border border-[#e3e8ef] rounded-lg p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" viewBox="0 0 256 417" fill="currentColor">
                <path d="M127.961 0l-2.795 9.5v275.668l2.795 2.79 127.962-75.638z" fillOpacity=".6"/>
                <path d="M127.962 0L0 212.32l127.962 75.639V154.158z" />
                <path d="M127.961 312.187l-1.575 1.92v98.199l1.575 4.6L256 236.587z" fillOpacity=".6"/>
                <path d="M127.962 416.905v-104.72L0 236.585z" />
                <path d="M127.961 287.958l127.96-75.637-127.96-58.162z" fillOpacity=".2"/>
                <path d="M0 212.32l127.96 75.638v-133.8z" fillOpacity=".6"/>
              </svg>
            </div>
            <div>
              <p className="text-xs font-medium text-[#697586]">ETH Raised</p>
              <p className="text-xl font-semibold text-[#0b0e15]">
                {hasLoadedStats ? `${totalRaisedEth.toFixed(4)}` : '0.0000'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${hasLoadedStats ? 'bg-emerald-500' : 'bg-gray-400 animate-pulse'}`}></div>
            <p className="text-xs text-[#697586]">Total Ethereum raised</p>
          </div>
        </div>
      </div>

      {/* Stats Collectors - Hidden */}
      <div className="hidden">
        {vaultAddresses.map((vaultAddress) => (
          <VaultStatsCollector
            key={`stats-${vaultAddress}`}
            vaultAddress={vaultAddress}
            onStatsData={(data) => handleStatsData(vaultAddress, data)}
          />
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2">
          <div className="text-sm text-[#697586]">
            <span className="font-semibold text-[#0b0e15]">{vaultAddresses.length}</span>{' '}
            {vaultAddresses.length === 1 ? 'campaign' : 'campaigns'}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vaultAddresses.map((vaultAddress) => (
            <VaultListItem
              key={vaultAddress}
              vaultAddress={vaultAddress}
              onClick={() => handleCardClick(vaultAddress)}
            />
          ))}
        </div>
      </div>

      {/* Modal Backdrop and Panel */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleCloseModal}
        >
          <div
            className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <VaultDetailPanel
              vaultAddress={selectedVault}
              onClose={handleCloseModal}
              isModal={true}
            />
          </div>
        </div>
      )}
    </>
  )
}
