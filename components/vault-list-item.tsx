'use client'

import { useVaultInfo } from '@/hooks/useFundraiseVault'
import { formatUnits } from 'viem'

interface VaultListItemProps {
  vaultAddress: `0x${string}`
  onClick: () => void
}

export function VaultListItem({ vaultAddress, onClick }: VaultListItemProps) {
  const vaultInfo = useVaultInfo(vaultAddress)

  if (vaultInfo.isLoading) {
    return (
      <div className="w-full bg-white border border-[#e3e8ef] rounded-md p-4 shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.05)]">
        <div className="animate-pulse space-y-2">
          <div className="h-4 bg-gray-200 rounded w-3/4" />
          <div className="h-3 bg-gray-200 rounded w-full" />
          <div className="h-2 bg-gray-200 rounded-full w-full" />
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

  const percentage = vaultInfo.expectedFundUsdc && vaultInfo.expectedFundUsdc > 0n
    ? Math.min((Number(totalUsdcRaised) / Number(expectedFundFormatted)) * 100, 100)
    : 0

  const isComplete = percentage >= 100

  return (
    <button
      onClick={onClick}
      className="w-full bg-white border border-[#e3e8ef] rounded-lg p-5 shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.05)] hover:shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_8px_16px_rgba(0,0,0,0.1)] hover:border-[#573bff] hover:-translate-y-1 transition-all duration-200 text-left group"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-base font-semibold text-[#0b0e15] tracking-tight truncate group-hover:text-[#573bff] transition-colors">
                {vaultInfo.projectName}
              </h3>
              {isComplete ? (
                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-full border border-blue-200 flex-shrink-0 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Complete
                </span>
              ) : (
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full border border-emerald-200 flex-shrink-0">
                  Active
                </span>
              )}
            </div>
            <p className="text-sm text-[#697586] line-clamp-2 leading-relaxed">
              {vaultInfo.projectDesc}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-[#f8f9fb] to-[#f3f4f7] rounded-md p-3 border border-[#e3e8ef]">
            <p className="text-xs text-[#697586] mb-1 font-medium">Raised</p>
            <p className="text-lg font-semibold text-[#0b0e15]">${parseFloat(totalUsdcRaised).toFixed(2)}</p>
          </div>
          <div className="bg-gradient-to-br from-[#f8f9fb] to-[#f3f4f7] rounded-md p-3 border border-[#e3e8ef]">
            <p className="text-xs text-[#697586] mb-1 font-medium">Goal</p>
            <p className="text-lg font-semibold text-[#0b0e15]">${parseFloat(expectedFundFormatted).toLocaleString('de-DE')}</p>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-[#573bff]">{percentage.toFixed(1)}% Funded</span>
            <span className="text-xs text-[#697586] font-medium">{parseFloat(totalUsdcRaised).toFixed(2)} USDC</span>
          </div>
          <div className="relative h-2 bg-[#f8f9fb] rounded-full overflow-hidden border border-[#e3e8ef]">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#573bff] to-[#0E76FD] rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        {/* View Details CTA */}
        <div className="flex items-center justify-between pt-2 border-t border-[#e3e8ef]">
          <span className="text-sm font-medium text-[#697586] group-hover:text-[#573bff] transition-colors">
            View Details
          </span>
          <svg className="w-5 h-5 text-[#697586] flex-shrink-0 group-hover:text-[#573bff] group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </div>
      </div>
    </button>
  )
}
