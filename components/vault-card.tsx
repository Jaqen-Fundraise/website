'use client'

import { useState, useEffect } from 'react'
import { useVaultInfo, useDepositEth } from '@/hooks/useFundraiseVault'
import { formatUnits } from 'viem'

interface VaultCardProps {
  vaultAddress: `0x${string}`
}

export function VaultCard({ vaultAddress }: VaultCardProps) {
  const [depositAmount, setDepositAmount] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const vaultInfo = useVaultInfo(vaultAddress)
  const { deposit, isPending, isConfirming, isConfirmed, hash } = useDepositEth(vaultAddress)

  const handleDeposit = () => {
    if (!depositAmount) return
    deposit(depositAmount)
    setDepositAmount('')
  }

  // Refetch vault info when deposit is confirmed
  useEffect(() => {
    if (isConfirmed) {
      vaultInfo.refetch()
    }
  }, [isConfirmed, vaultInfo])

  if (vaultInfo.isLoading) {
    return (
      <div className="bg-white border border-[#e3e8ef] rounded-md p-6 shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.05)]">
        <div className="animate-pulse space-y-4">
          <div className="h-5 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-200 rounded w-full" />
          <div className="h-4 bg-gray-200 rounded w-5/6" />
          <div className="h-2 bg-gray-200 rounded-full w-full mt-4" />
        </div>
      </div>
    )
  }

  const expectedFundFormatted = vaultInfo.expectedFundUsdc
    ? formatUnits(vaultInfo.expectedFundUsdc, 6)
    : '0'

  const lackAmountFormatted = vaultInfo.lackAmount
    ? formatUnits(vaultInfo.lackAmount, 6)
    : '0'

  const totalEthRaised = vaultInfo.totalAcumulatedEthFunds
    ? formatUnits(vaultInfo.totalAcumulatedEthFunds, 18)
    : '0'

  const totalUsdcRaised = vaultInfo.totalRaisedUsdc
    ? formatUnits(vaultInfo.totalRaisedUsdc, 6)
    : '0'

  const percentage = vaultInfo.expectedFundUsdc && vaultInfo.expectedFundUsdc > 0n
    ? Math.min((Number(totalUsdcRaised) / Number(expectedFundFormatted)) * 100, 100)
    : 0

  const isComplete = percentage >= 100

  return (
    <div className="bg-white border border-[#e3e8ef] rounded-md shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.05)] hover:shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_4px_8px_rgba(0,0,0,0.08)] transition-all duration-200 overflow-hidden">
      <div className="p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1.5">
              <h3 className="text-base font-semibold text-[#0b0e15] tracking-tight">
                {vaultInfo.projectName}
              </h3>
              {isComplete ? (
                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-full border border-blue-200 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Complete
                </span>
              ) : (
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full border border-emerald-200">
                  Active
                </span>
              )}
            </div>
            <p className="text-sm text-[#697586] line-clamp-2 leading-relaxed">
              {vaultInfo.projectDesc}
            </p>
          </div>
        </div>

        {/* Progress Section */}
        <div className="bg-gradient-to-br from-[#f8f9fb] to-[#f3f4f7] rounded-md p-4 space-y-3 border border-[#e3e8ef]">
          <div className="flex justify-between items-baseline">
            <div>
              <p className="text-xs text-[#697586] mb-1 font-medium">Total Raised</p>
              <div className="text-2xl font-semibold text-[#0b0e15] tracking-tight">
                ${parseFloat(totalUsdcRaised).toFixed(2)}
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#697586] mb-1 font-medium">Goal</p>
              <div className="text-base font-semibold text-[#0b0e15]">
                ${parseFloat(expectedFundFormatted).toLocaleString('de-DE')}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold text-[#573bff]">{percentage.toFixed(1)}% Funded</span>
              <span className="text-xs text-[#697586]">${parseFloat(lackAmountFormatted).toLocaleString('de-DE')} remaining</span>
            </div>
            <div className="relative h-2 bg-white rounded-full overflow-hidden border border-[#e3e8ef]">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#573bff] to-[#0E76FD] rounded-full transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Details */}
      {!isComplete && (
        <div className="border-t border-[#e3e8ef]">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full px-6 py-3 flex items-center justify-between text-sm font-medium text-[#0b0e15] hover:bg-[#f8f9fb] transition-all duration-200"
          >
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#573bff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Contribute to Campaign
            </span>
            <svg
              className={`w-4 h-4 transition-transform duration-200 text-[#697586] ${isExpanded ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

        {isExpanded && (
          <div className="px-6 pb-6 space-y-4 bg-[#fafbfc]">
            {/* Campaign Info */}
            <div className="grid grid-cols-2 gap-3 pt-4">
              <div className="bg-white rounded-md p-4 border border-[#e3e8ef]">
                <div className="text-xs text-[#697586] mb-1.5 font-medium">ETH Raised</div>
                <div className="text-sm font-semibold text-[#0b0e15]">{parseFloat(totalEthRaised).toFixed(4)} ETH</div>
              </div>

              <div className="bg-white rounded-md p-4 border border-[#e3e8ef]">
                <div className="text-xs text-[#697586] mb-1.5 font-medium">Contract</div>
                <div className="text-xs font-mono font-medium text-[#0b0e15]">
                  {vaultAddress.slice(0, 8)}...{vaultAddress.slice(-6)}
                </div>
              </div>
            </div>

            {/* Amount to Contribute */}
            <div className="bg-white rounded-md p-4 border border-[#e3e8ef]">
              <label className="text-sm font-semibold text-[#0b0e15] mb-3 block">
                Amount to Contribute
              </label>

              <div className="space-y-3">
                <div className="relative">
                  <input
                    type="number"
                    step="0.001"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="0.0"
                    className="w-full px-4 py-3 pr-20 border border-[#e3e8ef] rounded-md text-base font-medium text-[#0b0e15] placeholder-[#697586] focus:border-[#573bff] focus:ring-1 focus:ring-[#573bff] focus:outline-none transition-all duration-200"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 px-2.5 py-1.5 bg-[#f8f9fb] rounded-md border border-[#e3e8ef]">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-br from-[#627EEA] to-[#8A92B2]"></div>
                    <span className="text-sm font-semibold text-[#0b0e15]">ETH</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#697586]">Available Balance</span>
                  <span className="font-medium text-[#0b0e15]">-- ETH</span>
                </div>
              </div>
            </div>

            {/* Donate Button */}
            <button
              onClick={handleDeposit}
              disabled={isPending || isConfirming || !depositAmount}
              className="w-full px-4 py-3 bg-[#573bff] text-white rounded-full hover:bg-[#4a2edb] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold text-sm shadow-[0_2px_8px_rgba(87,59,255,0.3)] hover:shadow-[0_4px_12px_rgba(87,59,255,0.4)] disabled:shadow-none"
            >
              {isPending || isConfirming ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {isPending ? 'Confirming...' : 'Processing...'}
                </span>
              ) : (
                'Contribute Now'
              )}
            </button>

            {/* Transaction Status */}
            {hash && (
              <div className="bg-white border border-[#e3e8ef] rounded-md p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isConfirming ? 'bg-[#573bff] animate-pulse' : 'bg-emerald-600'}`} />
                    <p className="text-xs font-semibold text-[#0b0e15]">
                      {isConfirming ? 'Transaction Submitted' : isConfirmed ? 'Transaction Confirmed' : 'Transaction Submitted'}
                    </p>
                  </div>
                  {isConfirmed && (
                    <svg className="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>

                <a
                  href={`https://sepolia.basescan.org/tx/${hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-xs text-[#573bff] font-mono bg-[#f8f9fb] px-2 py-1.5 rounded hover:bg-[#573bff] hover:text-white transition-all duration-200 group"
                >
                  <div className="flex items-center justify-between">
                    <span>{hash.slice(0, 12)}...{hash.slice(-12)}</span>
                    <svg className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </div>
                </a>

                {isConfirming && (
                  <p className="text-xs text-[#573bff] font-medium flex items-center gap-2">
                    <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Waiting for confirmation...
                  </p>
                )}

                {isConfirmed && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-md p-2">
                    <p className="text-xs text-emerald-700 font-semibold">Contribution successful! Thank you for your support.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        </div>
      )}
    </div>
  )
}
