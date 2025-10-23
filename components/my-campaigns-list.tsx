'use client'

import { useState, useCallback } from 'react'
import { useAccount } from 'wagmi'
import { useGetVaults } from '@/hooks/useFundraiseFactory'
import { VaultWithAnalytics } from './vault-with-analytics'
import { aggregateVaultAnalytics } from '@/hooks/useVaultAnalytics'
import { CreateVaultForm } from './create-vault-form'

export function MyCampaignsList() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const { address: connectedAddress } = useAccount()
  const { data: allVaults, isLoading, error } = useGetVaults()

  const vaultAddresses = (allVaults as `0x${string}`[] | undefined) || []

  // Track analytics from all vaults
  const [vaultAnalytics, setVaultAnalytics] = useState<Map<string, {
    isOwner: boolean
    totalAcumulatedFunds?: bigint
    totalAcumulatedEthFunds?: bigint
    totalRaisedUsdc?: bigint
    expectedFundUsdc?: bigint
    isLoading: boolean
  }>>(new Map())

  const handleVaultData = useCallback((vaultAddress: string, data: {
    isOwner: boolean
    totalAcumulatedFunds?: bigint
    totalAcumulatedEthFunds?: bigint
    totalRaisedUsdc?: bigint
    expectedFundUsdc?: bigint
    isLoading: boolean
  }) => {
    setVaultAnalytics(prev => {
      const next = new Map(prev)
      next.set(vaultAddress, data)
      return next
    })
  }, [])

  // Calculate aggregated analytics
  const userVaultsData = Array.from(vaultAnalytics.values()).filter(v => v.isOwner)
  const aggregated = aggregateVaultAnalytics(userVaultsData)
  const hasLoadedVaults = vaultAnalytics.size === vaultAddresses.length && vaultAddresses.length > 0

  if (!connectedAddress) {
    return (
      <div className="bg-white border-2 border-dashed border-[#e3e8ef] rounded-lg p-16 text-center">{' '}
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-orange-100 to-red-100 rounded-lg flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-[#0b0e15] mb-2">Connect Your Wallet</h3>
          <p className="text-sm text-[#697586]">Please connect your wallet to view your campaigns</p>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#e3e8ef] border-t-[#573bff] rounded-full animate-spin" />
          <p className="text-sm text-[#697586] font-medium">Loading your campaigns...</p>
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
        <h3 className="text-base font-semibold text-red-900 mb-2">Error Loading Campaigns</h3>
        <p className="text-sm text-red-700">{error.message}</p>
      </div>
    )
  }



  return (
    <div className="space-y-6">
      {/* Header with Create Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#0b0e15]">My Campaigns</h2>
          <p className="text-sm text-[#697586] mt-1">Manage and track your fundraising campaigns</p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-4 py-2.5 bg-[#573bff] text-white rounded-lg hover:bg-[#4a2edb] transition-all duration-200 font-semibold text-sm shadow-md flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Create Campaign
        </button>
      </div>

      {/* Analytics Dashboard */}
      {hasLoadedVaults && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-[#e3e8ef] rounded-lg p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#573bff] to-[#0E76FD] flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-medium text-[#697586]">Total Raised</p>
                <p className="text-xl font-semibold text-[#0b0e15]">${aggregated.totalRaisedUsdc.toFixed(2)}</p>
              </div>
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
                <p className="text-xl font-semibold text-[#0b0e15]">{aggregated.activeCampaigns}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#e3e8ef] rounded-lg p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-medium text-[#697586]">Progress</p>
                <p className="text-xl font-semibold text-[#0b0e15]">{aggregated.overallProgress.toFixed(1)}%</p>
              </div>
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
                <p className="text-xl font-semibold text-[#0b0e15]">{aggregated.totalRaisedEth.toFixed(4)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Campaigns Grid or Empty State */}
      {!isLoading && hasLoadedVaults && aggregated.activeCampaigns === 0 ? (
        <div className="bg-white border-2 border-dashed border-[#e3e8ef] rounded-lg p-16 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-[#573bff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#0b0e15] mb-2">No campaigns created yet</h3>
            <p className="text-sm text-[#697586]">Click the &quot;Create Campaign&quot; button above to launch your first fundraising campaign</p>
          </div>
        </div>
      ) : !isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vaultAddresses.map((vaultAddress) => (
            <VaultWithAnalytics
              key={vaultAddress}
              vaultAddress={vaultAddress}
              connectedAddress={connectedAddress}
              onVaultData={(data) => handleVaultData(vaultAddress, data)}
            />
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-[#e3e8ef] border-t-[#573bff] rounded-full animate-spin" />
            <p className="text-sm text-[#697586] font-medium">Loading campaign data...</p>
          </div>
        </div>
      )}

      {/* Create Campaign Modal */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-[#e3e8ef] px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[#0b0e15]">Create New Campaign</h2>
                <p className="text-sm text-[#697586] mt-0.5">Launch your fundraising campaign</p>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#f8f9fb] transition-colors"
              >
                <svg className="w-5 h-5 text-[#697586]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <CreateVaultForm onSuccess={() => setIsCreateModalOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
