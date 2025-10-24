'use client'

import { useState, useEffect } from 'react'
import { useVaultInfo, useDepositEth, useDepositToken, useTokenApproval } from '@/hooks/useFundraiseVault'
import { formatUnits, parseUnits } from 'viem'
import { TOKENS } from '@/lib/contracts'
import { useAccount, useBalance, useReadContract } from 'wagmi'
import ERC20_ABI from '@/lib/abis/ERC20.json'

interface VaultDetailPanelProps {
  vaultAddress: `0x${string}` | null
  onClose: () => void
  isModal?: boolean
}

export function VaultDetailPanel({ vaultAddress, onClose, isModal = false }: VaultDetailPanelProps) {
  const [depositAmount, setDepositAmount] = useState('')
  const [selectedToken, setSelectedToken] = useState<'ETH' | 'USDC'>('ETH')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  
  const { address: userAddress } = useAccount()
  const vaultInfo = useVaultInfo(vaultAddress!)
  const { deposit: depositEth, isPending: isPendingEth, isConfirming: isConfirmingEth, isConfirmed: isConfirmedEth, hash: hashEth } = useDepositEth(vaultAddress!)
  const { deposit: depositToken, isPending: isPendingToken, isConfirming: isConfirmingToken, isConfirmed: isConfirmedToken, hash: hashToken } = useDepositToken(vaultAddress!)
  const { approve, allowance, refetchAllowance, isPending: isPendingApproval, isConfirming: isConfirmingApproval, isConfirmed: isConfirmedApproval, hash: hashApproval } = useTokenApproval(TOKENS.USDC, vaultAddress!)
  
  // Get ETH balance
  const { data: ethBalance } = useBalance({
    address: userAddress,
  })
  
  // Get USDC balance
  const { data: usdcBalanceRaw } = useReadContract({
    address: TOKENS.USDC,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: userAddress ? [userAddress] : undefined,
  })
  
  const usdcBalance = usdcBalanceRaw ? formatUnits(usdcBalanceRaw as bigint, 6) : '0'
  const ethBalanceFormatted = ethBalance ? formatUnits(ethBalance.value, 18) : '0'

  const isPending = selectedToken === 'ETH' ? isPendingEth : isPendingToken || isPendingApproval
  const isConfirming = selectedToken === 'ETH' ? isConfirmingEth : isConfirmingToken || isConfirmingApproval
  const isConfirmed = selectedToken === 'ETH' ? isConfirmedEth : isConfirmedToken
  const hash = selectedToken === 'ETH' ? hashEth : hashToken || hashApproval

  // Refetch vault info when ETH deposit is confirmed
  useEffect(() => {
    if (isConfirmedEth) {
      vaultInfo.refetch()
    }
  }, [isConfirmedEth, vaultInfo])

  // Refetch vault info and allowance when token deposit is confirmed
  useEffect(() => {
    if (isConfirmedToken) {
      vaultInfo.refetch()
      refetchAllowance()
    }
  }, [isConfirmedToken, vaultInfo, refetchAllowance])

  // Refetch allowance when approval is confirmed
  useEffect(() => {
    if (isConfirmedApproval) {
      refetchAllowance()
    }
  }, [isConfirmedApproval, refetchAllowance])

  const handleDeposit = () => {
    if (!depositAmount || !vaultAddress) return

    if (selectedToken === 'ETH') {
      depositEth(depositAmount)
      setDepositAmount('') // Clear amount only after ETH deposit
    } else {
      const amount = parseUnits(depositAmount, 6) // USDC has 6 decimals

      // Check if approval is needed
      if (!allowance || allowance < amount) {
        // Need to approve first - DON'T clear amount
        approve(amount)
      } else {
        // Already approved, deposit
        depositToken(TOKENS.USDC, amount)
        setDepositAmount('') // Clear amount only after token deposit
      }
    }
  }

  if (!vaultAddress) {
    return (
      <div className="w-96 bg-gradient-to-br from-[#f8f9fb] to-[#f3f4f7] border-l border-[#e3e8ef] p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center mx-auto mb-4 border border-[#e3e8ef]">
            <svg className="w-8 h-8 text-[#697586]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
            </svg>
          </div>
          <p className="text-sm text-[#697586]">Select a campaign to view details</p>
        </div>
      </div>
    )
  }

  if (vaultInfo.isLoading) {
    return (
      <div className="w-96 bg-white border-l border-[#e3e8ef] p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-200 rounded w-full" />
          <div className="h-20 bg-gray-200 rounded" />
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

  const containerClass = isModal 
    ? "flex flex-col h-full" 
    : "w-96 bg-white border-l border-[#e3e8ef] flex flex-col h-full"

  return (
    <div className={containerClass}>
      {/* Header */}
      <div className="p-6 border-b border-[#e3e8ef]">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#0b0e15]">Campaign Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#f8f9fb] rounded-full transition-colors"
          >
            <svg className="w-5 h-5 text-[#697586]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-[#0b0e15]">{vaultInfo.projectName}</h3>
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
          <p className="text-sm text-[#697586] leading-relaxed">{vaultInfo.projectDesc}</p>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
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

        {/* Campaign Info */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-[#f8f9fb] to-[#f3f4f7] rounded-md p-4 border border-[#e3e8ef]">
            <div className="text-xs text-[#697586] mb-1.5 font-medium">ETH Raised</div>
            <div className="text-sm font-semibold text-[#0b0e15]">{parseFloat(totalEthRaised).toFixed(4)} ETH</div>
          </div>

          <div className="bg-gradient-to-br from-[#f8f9fb] to-[#f3f4f7] rounded-md p-4 border border-[#e3e8ef]">
            <div className="text-xs text-[#697586] mb-1.5 font-medium">Contract</div>
            <div className="text-xs font-mono font-medium text-[#0b0e15]">
              {vaultAddress.slice(0, 8)}...{vaultAddress.slice(-6)}
            </div>
          </div>
        </div>

        {/* Campaign Complete Message */}
        {isComplete && (
          <div className="border-t border-[#e3e8ef] pt-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-lg p-6 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-200 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-700" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Campaign Completed!</h3>
              <p className="text-sm text-blue-700">
                This campaign has reached 100% of its funding goal. Thank you to all contributors for making this project possible!
              </p>
            </div>
          </div>
        )}

        {/* Contribute Section */}
        {!isComplete && (
          <div className="border-t border-[#e3e8ef] pt-4">
            <h3 className="text-sm font-semibold text-[#0b0e15] mb-4 flex items-center gap-2">
              <svg className="w-4 h-4 text-[#573bff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Contribute to Campaign
            </h3>

          <div className="space-y-4 overflow-visible">
            <div className="bg-gradient-to-br from-[#f8f9fb] to-[#f3f4f7] rounded-md p-4 border border-[#e3e8ef] overflow-visible">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-[#697586]">
                  Amount to Contribute
                </label>
                <span className="text-xs text-[#697586]">
                  Balance: <span className="font-semibold text-[#0b0e15]">
                    {selectedToken === 'ETH'
                      ? `${parseFloat(ethBalanceFormatted).toFixed(4)} ETH`
                      : `${parseFloat(usdcBalance).toFixed(2)} USDC`
                    }
                  </span>
                </span>
              </div>

              <div className="relative overflow-visible">
                <input
                  type="number"
                  step={selectedToken === 'ETH' ? '0.001' : '0.01'}
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="0.0"
                  className="w-full px-4 py-3 pr-32 border border-[#e3e8ef] rounded-md text-base font-medium text-[#0b0e15] placeholder-[#697586] focus:border-[#573bff] focus:ring-1 focus:ring-[#573bff] focus:outline-none transition-all duration-200 bg-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                {/* Custom Token Dropdown */}
                <div className="absolute right-3 top-1/2 -translate-y-1/2 z-50">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setIsDropdownOpen(!isDropdownOpen)
                    }}
                    className="flex items-center gap-2 px-3 py-2 bg-white rounded-md border border-[#e3e8ef] text-sm font-semibold text-[#0b0e15] cursor-pointer hover:border-[#573bff] focus:border-[#573bff] focus:ring-1 focus:ring-[#573bff] focus:outline-none transition-all"
                  >
                    {selectedToken === 'ETH' ? (
                      <svg className="w-4 h-4" viewBox="0 0 32 32" fill="none">
                        <circle cx="16" cy="16" r="16" fill="#627EEA"/>
                        <path d="M16.498 4v8.87l7.497 3.35z" fill="#fff" fillOpacity=".602"/>
                        <path d="M16.498 4L9 16.22l7.498-3.35z" fill="#fff"/>
                        <path d="M16.498 21.968v6.027L24 17.616z" fill="#fff" fillOpacity=".602"/>
                        <path d="M16.498 27.995v-6.028L9 17.616z" fill="#fff"/>
                        <path d="M16.498 20.573l7.497-4.353-7.497-3.348z" fill="#fff" fillOpacity=".2"/>
                        <path d="M9 16.22l7.498 4.353v-7.701z" fill="#fff" fillOpacity=".602"/>
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" viewBox="0 0 32 32" fill="none">
                        <circle cx="16" cy="16" r="16" fill="#2775CA"/>
                        <path d="M20.022 18.124c-1.313.827-3.047 1.24-5.201 1.24-2.155 0-3.889-.413-5.201-1.24C8.307 17.297 7.5 15.975 7.5 14.256c0-1.72.806-3.042 2.12-3.868 1.312-.827 3.046-1.24 5.2-1.24 2.155 0 3.889.413 5.202 1.24 1.313.826 2.119 2.148 2.119 3.868 0 1.719-.806 3.04-2.119 3.868zm-5.201-7.348c-3.642 0-6.596 1.475-6.596 3.296 0 1.821 2.954 3.296 6.596 3.296s6.596-1.475 6.596-3.296c0-1.821-2.954-3.296-6.596-3.296zm0 11.092c-2.044 0-3.907-.372-5.201-1.036v1.551c0 1.821 2.954 3.296 6.596 3.296s6.596-1.475 6.596-3.296v-1.551c-1.293.664-3.157 1.036-5.201 1.036zm0-3.296c-2.044 0-3.907-.372-5.201-1.036v1.551c0 1.821 2.954 3.296 6.596 3.296s6.596-1.475 6.596-3.296v-1.551c-1.293.664-3.157 1.036-5.201 1.036z" fill="#fff"/>
                      </svg>
                    )}
                    <span>{selectedToken}</span>
                    <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {isDropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-[100]"
                        onClick={() => setIsDropdownOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-full bg-white border border-[#e3e8ef] rounded-md shadow-lg z-[101] overflow-hidden">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedToken('ETH')
                            setIsDropdownOpen(false)
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-[#f8f9fb] transition-colors text-sm font-semibold text-[#0b0e15]"
                        >
                          <svg className="w-4 h-4" viewBox="0 0 32 32" fill="none">
                            <circle cx="16" cy="16" r="16" fill="#627EEA"/>
                            <path d="M16.498 4v8.87l7.497 3.35z" fill="#fff" fillOpacity=".602"/>
                            <path d="M16.498 4L9 16.22l7.498-3.35z" fill="#fff"/>
                            <path d="M16.498 21.968v6.027L24 17.616z" fill="#fff" fillOpacity=".602"/>
                            <path d="M16.498 27.995v-6.028L9 17.616z" fill="#fff"/>
                            <path d="M16.498 20.573l7.497-4.353-7.497-3.348z" fill="#fff" fillOpacity=".2"/>
                            <path d="M9 16.22l7.498 4.353v-7.701z" fill="#fff" fillOpacity=".602"/>
                          </svg>
                          <span>ETH</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedToken('USDC')
                            setIsDropdownOpen(false)
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-[#f8f9fb] transition-colors text-sm font-semibold text-[#0b0e15]"
                        >
                          <svg className="w-4 h-4" viewBox="0 0 32 32" fill="none">
                            <circle cx="16" cy="16" r="16" fill="#2775CA"/>
                            <path d="M20.022 18.124c-1.313.827-3.047 1.24-5.201 1.24-2.155 0-3.889-.413-5.201-1.24C8.307 17.297 7.5 15.975 7.5 14.256c0-1.72.806-3.042 2.12-3.868 1.312-.827 3.046-1.24 5.2-1.24 2.155 0 3.889.413 5.202 1.24 1.313.826 2.119 2.148 2.119 3.868 0 1.719-.806 3.04-2.119 3.868zm-5.201-7.348c-3.642 0-6.596 1.475-6.596 3.296 0 1.821 2.954 3.296 6.596 3.296s6.596-1.475 6.596-3.296c0-1.821-2.954-3.296-6.596-3.296zm0 11.092c-2.044 0-3.907-.372-5.201-1.036v1.551c0 1.821 2.954 3.296 6.596 3.296s6.596-1.475 6.596-3.296v-1.551c-1.293.664-3.157 1.036-5.201 1.036zm0-3.296c-2.044 0-3.907-.372-5.201-1.036v1.551c0 1.821 2.954 3.296 6.596 3.296s6.596-1.475 6.596-3.296v-1.551c-1.293.664-3.157 1.036-5.201 1.036z" fill="#fff"/>
                          </svg>
                          <span>USDC</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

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
                  {isPending ? 'Confirming...' : isConfirmingApproval ? 'Approving...' : 'Processing...'}
                </span>
              ) : selectedToken === 'USDC' && (!allowance || (depositAmount && allowance < parseUnits(depositAmount, 6))) ? (
                'Approve USDC'
              ) : (
                'Contribute Now'
              )}
            </button>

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
                    <p className="text-xs text-emerald-700 font-semibold">
                      {selectedToken === 'USDC' && (!allowance || (depositAmount && allowance < parseUnits(depositAmount, 6)))
                        ? 'Approval successful! Now you can contribute.'
                        : 'Contribution successful! Thank you for your support.'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
          </div>
        )}
      </div>
    </div>
  )
}
