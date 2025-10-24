'use client'

import { useState, useEffect } from 'react'
import { useVaultInfo, useCollectEthFund, useCollectFund } from '@/hooks/useFundraiseVault'
import { formatUnits, parseEther, parseUnits } from 'viem'

interface MyCampaignCardProps {
  vaultAddress: `0x${string}`
}

type WithdrawToken = 'ETH' | 'USDC'

export function MyCampaignCard({ vaultAddress }: MyCampaignCardProps) {
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [showWithdrawForm, setShowWithdrawForm] = useState(false)
  const [selectedToken, setSelectedToken] = useState<WithdrawToken>('ETH')

  const vaultInfo = useVaultInfo(vaultAddress)
  const { collect: collectEth, isPending: isPendingEth, isConfirming: isConfirmingEth, isConfirmed: isConfirmedEth, hash: hashEth } = useCollectEthFund(vaultAddress)
  const { collect: collectUsdc, isPending: isPendingUsdc, isConfirming: isConfirmingUsdc, isConfirmed: isConfirmedUsdc, hash: hashUsdc } = useCollectFund(vaultAddress)

  const isPending = selectedToken === 'ETH' ? isPendingEth : isPendingUsdc
  const isConfirming = selectedToken === 'ETH' ? isConfirmingEth : isConfirmingUsdc
  const isConfirmed = selectedToken === 'ETH' ? isConfirmedEth : isConfirmedUsdc
  const hash = selectedToken === 'ETH' ? hashEth : hashUsdc

  // Refetch vault info when ETH withdrawal is confirmed
  useEffect(() => {
    if (isConfirmedEth) {
      vaultInfo.refetch()
    }
  }, [isConfirmedEth, vaultInfo])

  // Refetch vault info when USDC withdrawal is confirmed
  useEffect(() => {
    if (isConfirmedUsdc) {
      vaultInfo.refetch()
    }
  }, [isConfirmedUsdc, vaultInfo])

  if (vaultInfo.isLoading) {
    return (
      <div className="bg-white border border-[#e3e8ef] rounded-lg p-6 shadow-sm">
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

  const availableEthBalance = vaultInfo.totalEthFunds !== undefined
    ? formatUnits(vaultInfo.totalEthFunds, 18)
    : '0'

  const availableUsdcBalance = vaultInfo.totalFunds !== undefined
    ? formatUnits(vaultInfo.totalFunds, 6)
    : '0'

  const percentage = vaultInfo.expectedFundUsdc && vaultInfo.expectedFundUsdc > 0n
    ? Math.min((Number(totalUsdcRaised) / Number(expectedFundFormatted)) * 100, 100)
    : 0

  const isComplete = percentage >= 100

  const hasAvailableEthBalance = vaultInfo.totalEthFunds !== undefined && vaultInfo.totalEthFunds > 0n
  const hasAvailableUsdcBalance = vaultInfo.totalFunds !== undefined && vaultInfo.totalFunds > 0n

  const currentAvailableBalance = selectedToken === 'ETH' ? availableEthBalance : availableUsdcBalance

  const handleWithdraw = () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) return
    
    if (selectedToken === 'ETH') {
      collectEth(parseEther(withdrawAmount))
    } else {
      collectUsdc(vaultInfo.usdcAddress, parseUnits(withdrawAmount, 6))
    }
    
    setWithdrawAmount('')
    // Don't close form immediately - keep it open to show transaction status
  }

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

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="bg-white rounded-md p-3 border border-[#e3e8ef]">
            <div className="text-xs text-[#697586] mb-1 font-medium">ETH Raised</div>
            <div className="text-sm font-semibold text-[#0b0e15]">{parseFloat(totalEthRaised).toFixed(4)} ETH</div>
          </div>

          <div className="bg-white rounded-md p-3 border border-[#e3e8ef]">
            <div className="text-xs text-[#697586] mb-1 font-medium">USDC Raised</div>
            <div className="text-sm font-semibold text-[#0b0e15]">${parseFloat(totalUsdcRaised).toFixed(2)}</div>
          </div>

          <div className={`rounded-md p-3 border ${hasAvailableEthBalance ? 'border-emerald-200 bg-emerald-50' : 'border-[#e3e8ef] bg-white'}`}>
            <div className={`text-xs mb-1 font-medium ${hasAvailableEthBalance ? 'text-emerald-700' : 'text-[#697586]'}`}>Available ETH</div>
            <div className={`text-sm font-semibold ${hasAvailableEthBalance ? 'text-emerald-900' : 'text-[#0b0e15]'}`}>{parseFloat(availableEthBalance).toFixed(4)} ETH</div>
          </div>

          <div className={`rounded-md p-3 border ${hasAvailableUsdcBalance ? 'border-emerald-200 bg-emerald-50' : 'border-[#e3e8ef] bg-white'}`}>
            <div className={`text-xs mb-1 font-medium ${hasAvailableUsdcBalance ? 'text-emerald-700' : 'text-[#697586]'}`}>Available USDC</div>
            <div className={`text-sm font-semibold ${hasAvailableUsdcBalance ? 'text-emerald-900' : 'text-[#0b0e15]'}`}>${parseFloat(availableUsdcBalance).toFixed(2)}</div>
          </div>
        </div>

        {/* Withdraw Section */}
        {!showWithdrawForm ? (
          <div>
            <button
              onClick={() => {
                // Auto-select token with available balance
                if (hasAvailableEthBalance) {
                  setSelectedToken('ETH')
                } else if (hasAvailableUsdcBalance) {
                  setSelectedToken('USDC')
                }
                setShowWithdrawForm(true)
              }}
              disabled={!hasAvailableEthBalance && !hasAvailableUsdcBalance}
              className="w-full px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold text-sm shadow-sm"
            >
              Withdraw Funds
            </button>
            {!hasAvailableEthBalance && !hasAvailableUsdcBalance && (
              <p className="text-xs text-[#697586] mt-2 text-center">
                No funds available to withdraw
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            {/* Token Selector */}
            <div className="flex gap-2 p-1 bg-[#f8f9fb] rounded-lg border border-[#e3e8ef]">
              <button
                onClick={() => setSelectedToken('ETH')}
                disabled={!hasAvailableEthBalance}
                className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all duration-200 ${
                  selectedToken === 'ETH'
                    ? 'bg-white text-[#573bff] shadow-sm border border-[#e3e8ef]'
                    : 'text-[#697586] hover:text-[#0b0e15] disabled:opacity-40 disabled:cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-br from-[#627EEA] to-[#8A92B2]"></div>
                  <span>ETH</span>
                </div>
              </button>
              <button
                onClick={() => setSelectedToken('USDC')}
                disabled={!hasAvailableUsdcBalance}
                className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all duration-200 ${
                  selectedToken === 'USDC'
                    ? 'bg-white text-[#573bff] shadow-sm border border-[#e3e8ef]'
                    : 'text-[#697586] hover:text-[#0b0e15] disabled:opacity-40 disabled:cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-br from-[#2775CA] to-[#60A5FA]"></div>
                  <span>USDC</span>
                </div>
              </button>
            </div>

            <div className="bg-[#fafbfc] rounded-lg p-4 border border-[#e3e8ef]">
              <label className="text-xs font-semibold text-[#0b0e15] mb-2 block">
                Withdraw Amount ({selectedToken})
              </label>
              <div className="relative">
                <input
                  type="number"
                  step={selectedToken === 'ETH' ? '0.001' : '0.01'}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="0.0"
                  max={currentAvailableBalance}
                  className="w-full px-3 py-2 pr-16 border border-[#e3e8ef] rounded-md text-sm font-medium text-[#0b0e15] placeholder-[#697586] focus:border-[#573bff] focus:ring-1 focus:ring-[#573bff] focus:outline-none transition-all duration-200"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2 py-1 bg-white rounded border border-[#e3e8ef]">
                  <div className={`w-3 h-3 rounded-full ${
                    selectedToken === 'ETH' 
                      ? 'bg-gradient-to-br from-[#627EEA] to-[#8A92B2]'
                      : 'bg-gradient-to-br from-[#2775CA] to-[#60A5FA]'
                  }`}></div>
                  <span className="text-xs font-semibold text-[#0b0e15]">{selectedToken}</span>
                </div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-[#697586]">
                  Available: {parseFloat(currentAvailableBalance).toFixed(selectedToken === 'ETH' ? 4 : 2)} {selectedToken}
                </span>
                <button
                  onClick={() => setWithdrawAmount(currentAvailableBalance)}
                  className="text-xs font-semibold text-[#573bff] hover:text-[#4a2edb]"
                >
                  Max
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowWithdrawForm(false)
                  setWithdrawAmount('')
                }}
                className="flex-1 px-4 py-2 bg-white border border-[#e3e8ef] text-[#697586] rounded-lg hover:bg-[#f8f9fb] transition-all duration-200 font-medium text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleWithdraw}
                disabled={isPending || isConfirming || !withdrawAmount || parseFloat(withdrawAmount) <= 0}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold text-sm shadow-sm"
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
                  'Withdraw'
                )}
              </button>
            </div>

            {/* Transaction Status */}
            {hash && (
              <div className="bg-white border border-[#e3e8ef] rounded-md p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isConfirming ? 'bg-emerald-500 animate-pulse' : 'bg-emerald-600'}`} />
                    <p className="text-xs font-semibold text-[#0b0e15]">
                      {isConfirming ? 'Withdrawal Submitted' : isConfirmed ? 'Withdrawal Confirmed' : 'Withdrawal Submitted'}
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
                  className="block text-xs text-emerald-600 font-mono bg-emerald-50 px-2 py-1.5 rounded hover:bg-emerald-600 hover:text-white transition-all duration-200 group"
                >
                  <div className="flex items-center justify-between">
                    <span>{hash.slice(0, 12)}...{hash.slice(-12)}</span>
                    <svg className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </div>
                </a>

                {isConfirming && (
                  <p className="text-xs text-emerald-600 font-medium flex items-center gap-2">
                    <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Waiting for confirmation...
                  </p>
                )}

                {isConfirmed && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-md p-2 flex items-center justify-between">
                    <p className="text-xs text-emerald-700 font-semibold">Withdrawal successful! Funds sent to your wallet.</p>
                    <button
                      onClick={() => setShowWithdrawForm(false)}
                      className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 px-2 py-1 hover:bg-emerald-100 rounded transition-colors"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Transaction Status (outside form - always visible after withdrawal) */}
        {!showWithdrawForm && (hashEth || hashUsdc) && (
          <div className="bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-200 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <p className="text-sm font-semibold text-emerald-900">
                  Last Withdrawal Confirmed
                </p>
              </div>
            </div>
            
            {hashEth && (
              <a
                href={`https://sepolia.basescan.org/tx/${hashEth}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs text-emerald-700 font-mono bg-white px-3 py-2 rounded border border-emerald-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all duration-200 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase">ETH</span>
                    <span>{hashEth.slice(0, 10)}...{hashEth.slice(-10)}</span>
                  </div>
                  <svg className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </div>
              </a>
            )}
            
            {hashUsdc && (
              <a
                href={`https://sepolia.basescan.org/tx/${hashUsdc}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs text-emerald-700 font-mono bg-white px-3 py-2 rounded border border-emerald-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all duration-200 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase">USDC</span>
                    <span>{hashUsdc.slice(0, 10)}...{hashUsdc.slice(-10)}</span>
                  </div>
                  <svg className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </div>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
