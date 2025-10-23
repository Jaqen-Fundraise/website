'use client'

import { useState, useEffect } from 'react'
import { useCreateVault } from '@/hooks/useFundraiseFactory'
import { parseUnits } from 'viem'

interface CreateVaultFormProps {
  onSuccess?: () => void
}

export function CreateVaultForm({ onSuccess }: CreateVaultFormProps = {}) {
  const [projectName, setProjectName] = useState('')
  const [projectDesc, setProjectDesc] = useState('')
  const [expectedFund, setExpectedFund] = useState('')

  const { createVault, isPending, isConfirming, isConfirmed, hash } = useCreateVault()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!projectName || !projectDesc || !expectedFund) return

    // Convert USDC amount to proper decimals (6 decimals for USDC)
    const expectedFundUsdc = parseUnits(expectedFund, 6)
    createVault(projectName, projectDesc, expectedFundUsdc)
  }

  // Call onSuccess when campaign is created successfully
  useEffect(() => {
    if (isConfirmed && onSuccess) {
      // Add a small delay to show success message
      const timer = setTimeout(() => {
        onSuccess()
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [isConfirmed, onSuccess])

  return (
    <div className="bg-white border border-[#e3e8ef] rounded-md shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_1px_2px_rgba(0,0,0,0.05)]">
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {/* Campaign Name */}
        <div className="bg-gradient-to-br from-[#f8f9fb] to-[#f3f4f7] rounded-md p-4 border border-[#e3e8ef]">
          <label className="block text-sm font-semibold text-[#0b0e15] mb-3">
            Campaign Name
          </label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="w-full px-4 py-3 border border-[#e3e8ef] rounded-md text-lg font-semibold text-[#0b0e15] placeholder-[#697586] focus:border-[#573bff] focus:ring-1 focus:ring-[#573bff] focus:outline-none transition-all duration-200 bg-white"
            placeholder="Enter your campaign name"
            required
          />
          <div className="mt-3 text-xs">
            <span className="text-[#697586]">Choose a memorable and descriptive name</span>
          </div>
        </div>

        {/* Campaign Description */}
        <div className="bg-gradient-to-br from-[#f8f9fb] to-[#f3f4f7] rounded-md p-4 border border-[#e3e8ef]">
          <label className="block text-sm font-semibold text-[#0b0e15] mb-3">
            Campaign Description
          </label>
          <textarea
            value={projectDesc}
            onChange={(e) => setProjectDesc(e.target.value)}
            className="w-full px-4 py-3 border border-[#e3e8ef] rounded-md text-base text-[#0b0e15] placeholder-[#697586] focus:border-[#573bff] focus:ring-1 focus:ring-[#573bff] focus:outline-none transition-all duration-200 resize-none bg-white"
            rows={6}
            placeholder="Describe your project goals, timeline, and how the funds will be used..."
            required
          />
          <div className="flex items-center justify-between mt-3 text-xs">
            <span className="text-[#697586]">Be clear and compelling</span>
            <span className="text-[#697586] font-medium">{projectDesc.length} characters</span>
          </div>
        </div>

        {/* Funding Goal */}
        <div className="bg-gradient-to-br from-[#f8f9fb] to-[#f3f4f7] rounded-md p-4 border border-[#e3e8ef]">
          <label className="block text-sm font-semibold text-[#0b0e15] mb-3">
            Funding Goal
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.01"
              value={expectedFund}
              onChange={(e) => setExpectedFund(e.target.value)}
              className="w-full px-4 py-3 pr-24 border border-[#e3e8ef] rounded-md text-lg font-semibold text-[#0b0e15] placeholder-[#697586] focus:border-[#573bff] focus:ring-1 focus:ring-[#573bff] focus:outline-none transition-all duration-200 bg-white"
              placeholder="10000.00"
              required
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 px-2.5 py-1.5 bg-[#f8f9fb] rounded-md border border-[#e3e8ef]">
              <div className="w-4 h-4 rounded-full bg-[#0E76FD]"></div>
              <span className="text-sm font-semibold text-[#0b0e15]">USDC</span>
            </div>
          </div>
          <div className="flex items-center justify-between mt-3 text-xs">
            <span className="text-[#697586]">Set a realistic goal</span>
            <span className="font-semibold text-[#573bff]">
              ${expectedFund ? parseFloat(expectedFund).toLocaleString() : '0.00'} USD
            </span>
          </div>
        </div>

        {/* Fee Information */}
        <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-md p-4 border border-emerald-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm font-semibold text-[#0b0e15]">Platform Fee</span>
            </div>
            <span className="text-lg font-semibold text-emerald-600">0%</span>
          </div>
          <p className="text-xs text-[#697586] mt-1.5">You keep 100% of what you raise. No hidden fees.</p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isPending || isConfirming}
          className="w-full px-4 py-3 bg-[#573bff] text-white rounded-full hover:bg-[#4a2edb] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold text-sm shadow-[0_2px_8px_rgba(87,59,255,0.3)] hover:shadow-[0_4px_12px_rgba(87,59,255,0.4)] disabled:shadow-none"
        >
          {isPending || isConfirming ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              {isPending ? 'Confirming Transaction...' : 'Creating Campaign...'}
            </span>
          ) : (
            'Create Campaign'
          )}
        </button>

        {/* Transaction Status */}
        {hash && (
          <div className="bg-white border border-[#e3e8ef] rounded-md p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isConfirming ? 'bg-[#573bff] animate-pulse' : 'bg-emerald-600'}`} />
                <p className="text-sm font-semibold text-[#0b0e15]">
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
              className="block text-xs text-[#573bff] font-mono bg-[#f8f9fb] px-3 py-2 rounded hover:bg-[#573bff] hover:text-white transition-all duration-200 group"
            >
              <div className="flex items-center justify-between">
                <span className="break-all">{hash.slice(0, 16)}...{hash.slice(-16)}</span>
                <svg className="w-4 h-4 ml-2 flex-shrink-0 opacity-60 group-hover:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
              <div className="bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
                <p className="text-xs text-emerald-700 font-semibold">Campaign created successfully!</p>
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  )
}
