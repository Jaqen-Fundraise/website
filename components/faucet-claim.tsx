'use client'

import { useState, useEffect } from 'react'
import { useMintMockUSDC, useUSDCBalance } from '@/hooks/useMockUSDC'
import { useAccount } from 'wagmi'
import { formatUnits } from 'viem'

export function FaucetClaim() {
  const [amount, setAmount] = useState('1000')
  const { mintTokens, isConfirming, isConfirmed, isPending, hash } = useMintMockUSDC()
  const { data: balance, refetch: refetchBalance } = useUSDCBalance()
  const { isConnected } = useAccount()

  // Type assertion for balance
  const balanceValue = balance as bigint | undefined

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || !isConnected) return
    mintTokens(amount)
  }

  // Refetch balance when transaction is confirmed
  useEffect(() => {
    if (isConfirmed) {
      refetchBalance()
    }
  }, [isConfirmed, refetchBalance])

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white border border-[#e3e8ef] rounded-lg shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.05)] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#573bff] to-[#6c4fff] px-6 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
              <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">MockUSDC Faucet</h2>
              <p className="text-white/80 text-sm">Get testnet tokens for Base Sepolia</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {!isConnected ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-[#f8f9fb] rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-[#697586]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-[#0b0e15] mb-2">Connect Your Wallet</h3>
              <p className="text-sm text-[#697586]">Please connect your wallet to claim testnet tokens</p>
            </div>
          ) : (
            <>
              {/* Current Balance */}
              <div className="bg-gradient-to-br from-[#f8f9fb] to-[#f3f4f7] rounded-md p-5 border border-[#e3e8ef]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#697586] uppercase tracking-wider mb-1">Your Balance</p>
                    <p className="text-2xl font-bold text-[#0b0e15]">
                      {balanceValue ? formatUnits(balanceValue, 6) : '0'} <span className="text-lg text-[#697586]">USDC</span>
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-[#0E76FD] rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Claim Form */}
              <form onSubmit={handleClaim} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#0b0e15] mb-2">
                    Amount to Claim
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full px-4 py-3 pr-24 border border-[#e3e8ef] rounded-md text-lg font-semibold text-[#0b0e15] placeholder-[#697586] focus:border-[#573bff] focus:ring-2 focus:ring-[#573bff]/20 focus:outline-none transition-all duration-200 bg-white"
                      placeholder="1000.00"
                      required
                      disabled={isPending || isConfirming}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 px-2.5 py-1.5 bg-[#f8f9fb] rounded-md border border-[#e3e8ef]">
                      <div className="w-4 h-4 rounded-full bg-[#0E76FD]"></div>
                      <span className="text-sm font-semibold text-[#0b0e15]">USDC</span>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-[#697586]">
                    Get testnet USDC tokens to use in the fundraising platform
                  </p>
                </div>

                {/* Quick Amount Buttons */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAmount('100')}
                    className="flex-1 px-3 py-2 text-sm font-medium text-[#697586] bg-white border border-[#e3e8ef] rounded-md hover:bg-[#f8f9fb] hover:text-[#0b0e15] transition-all duration-200"
                    disabled={isPending || isConfirming}
                  >
                    100
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmount('1000')}
                    className="flex-1 px-3 py-2 text-sm font-medium text-[#697586] bg-white border border-[#e3e8ef] rounded-md hover:bg-[#f8f9fb] hover:text-[#0b0e15] transition-all duration-200"
                    disabled={isPending || isConfirming}
                  >
                    1,000
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmount('10000')}
                    className="flex-1 px-3 py-2 text-sm font-medium text-[#697586] bg-white border border-[#e3e8ef] rounded-md hover:bg-[#f8f9fb] hover:text-[#0b0e15] transition-all duration-200"
                    disabled={isPending || isConfirming}
                  >
                    10,000
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmount('100000')}
                    className="flex-1 px-3 py-2 text-sm font-medium text-[#697586] bg-white border border-[#e3e8ef] rounded-md hover:bg-[#f8f9fb] hover:text-[#0b0e15] transition-all duration-200"
                    disabled={isPending || isConfirming}
                  >
                    100,000
                  </button>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isPending || isConfirming || !amount}
                  className="w-full px-6 py-3 bg-[#573bff] text-white rounded-md font-semibold text-base hover:bg-[#4a2edb] transition-all duration-200 shadow-[0_2px_8px_rgba(87,59,255,0.3)] hover:shadow-[0_4px_12px_rgba(87,59,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#573bff] disabled:shadow-[0_2px_8px_rgba(87,59,255,0.3)]"
                >
                  {isPending || isConfirming ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {isPending ? 'Waiting for approval...' : 'Processing...'}
                    </span>
                  ) : (
                    'Claim Tokens'
                  )}
                </button>
              </form>

              {/* Transaction Status */}
              {hash && (
                <div className={`p-4 rounded-md border ${
                  isConfirmed
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-blue-50 border-blue-200'
                }`}>
                  <div className="flex items-start gap-3">
                    {isConfirmed ? (
                      <svg className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg className="animate-spin h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold ${
                        isConfirmed ? 'text-emerald-900' : 'text-blue-900'
                      }`}>
                        {isConfirmed ? 'Tokens claimed successfully!' : 'Transaction pending...'}
                      </p>
                      <p className="text-xs text-[#697586] mt-1 break-all">
                        Transaction: {hash.slice(0, 10)}...{hash.slice(-8)}
                      </p>
                      <a
                        href={`https://sepolia.basescan.org/tx/${hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#573bff] hover:underline mt-1 inline-block"
                      >
                        View on BaseScan →
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Info Box */}
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <div className="flex gap-3">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-blue-900 mb-1">Testnet Only</h4>
                    <p className="text-xs text-blue-700">
                      These tokens have no real value and are only for testing on Base Sepolia testnet.
                      You can claim as many times as you need for testing purposes.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
