'use client'

import { useVaultInfo } from '@/hooks/useFundraiseVault'
import { formatUnits } from 'viem'

interface ContributionCardProps {
  vaultAddress: `0x${string}`
  contributionAmount: bigint
}

export function ContributionCard({ vaultAddress, contributionAmount }: ContributionCardProps) {
  const vaultInfo = useVaultInfo(vaultAddress)

  if (vaultInfo.isLoading) {
    return (
      <div className="bg-white border border-[#e3e8ef] rounded-lg p-6 shadow-sm">
        <div className="animate-pulse space-y-4">
          <div className="h-5 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-200 rounded w-full" />
          <div className="h-4 bg-gray-200 rounded w-5/6" />
        </div>
      </div>
    )
  }

  const expectedFundFormatted = vaultInfo.expectedFundUsdc
    ? formatUnits(vaultInfo.expectedFundUsdc, 6)
    : '0'

  const totalUsdcRaised = vaultInfo.totalRaisedUsdc
    ? formatUnits(vaultInfo.totalRaisedUsdc, 6)
    : '0'

  const contributionUsdc = formatUnits(contributionAmount, 6)

  const percentage = vaultInfo.expectedFundUsdc && vaultInfo.expectedFundUsdc > 0n
    ? Math.min((Number(totalUsdcRaised) / Number(expectedFundFormatted)) * 100, 100)
    : 0

  return (
    <div className="bg-white border border-[#e3e8ef] rounded-lg shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      <div className="p-6 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1.5">
              <h3 className="text-base font-semibold text-[#0b0e15] tracking-tight">
                {vaultInfo.projectName}
              </h3>
              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-full border border-blue-200">
                Contributed
              </span>
            </div>
            <p className="text-sm text-[#697586] line-clamp-2 leading-relaxed">
              {vaultInfo.projectDesc}
            </p>
          </div>
        </div>

        {/* Contribution Section */}
        <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-md p-4 border border-emerald-200">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-xs font-semibold text-emerald-900">Your Contribution</p>
          </div>
          <div className="text-2xl font-bold text-emerald-900">
            ${parseFloat(contributionUsdc).toFixed(2)}
          </div>
        </div>

        {/* Campaign Progress */}
        <div className="bg-[#f8f9fb] rounded-md p-4 space-y-2 border border-[#e3e8ef]">
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#697586] font-medium">Campaign Progress</span>
            <span className="font-semibold text-[#573bff]">{percentage.toFixed(1)}%</span>
          </div>
          <div className="relative h-2 bg-white rounded-full overflow-hidden border border-[#e3e8ef]">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#573bff] to-[#0E76FD] rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#697586]">Raised: ${parseFloat(totalUsdcRaised).toFixed(2)}</span>
            <span className="text-[#697586]">Goal: ${parseFloat(expectedFundFormatted).toLocaleString('de-DE')}</span>
          </div>
        </div>

        {/* Contract Address */}
        <div className="pt-2 flex items-center justify-between text-xs">
          <span className="text-[#697586]">Contract:</span>
          <span className="font-mono font-medium text-[#0b0e15]">
            {vaultAddress.slice(0, 8)}...{vaultAddress.slice(-6)}
          </span>
        </div>
      </div>
    </div>
  )
}
