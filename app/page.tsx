'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ConnectButton } from "@/components/connect-button";
import { VaultList } from "@/components/vault-list";
import { MyCampaignsList } from "@/components/my-campaigns-list";
import { MyContributionsList } from "@/components/my-contributions-list";
import { FaucetClaim } from "@/components/faucet-claim";

type View = 'donate' | 'my-campaigns' | 'my-contributions' | 'faucet'

export default function Home() {
  const [activeView, setActiveView] = useState<View>('donate')

  return (
    <div className="min-h-screen bg-[#fafbfc] flex">
      {/* Left Sidebar */}
      <aside className="w-64 bg-white border-r border-[#e3e8ef] fixed h-full flex flex-col shadow-[0_0_0_1px_rgba(0,0,0,0.02)]">
        <div className="p-5">
          {/* Logo */}
          <div className="flex items-center gap-1 mb-8">
            <Image src="/logo.svg" alt="Jaqen logo" width={36} height={36} className="w-9 h-9" />
            <div>
              <h1 className="text-base font-semibold text-[#0b0e15] tracking-tight">Jaqen</h1>
              <p className="text-xs text-[#697586]">Permissionless Fundraising</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            <button
              onClick={() => setActiveView('donate')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeView === 'donate'
                  ? 'bg-[#573bff] text-white shadow-[0_1px_3px_rgba(87,59,255,0.3)]'
                  : 'text-[#697586] hover:bg-[#f8f9fb] hover:text-[#0b0e15]'
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              All Campaigns
            </button>

            <button
              onClick={() => setActiveView('my-campaigns')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeView === 'my-campaigns'
                  ? 'bg-[#573bff] text-white shadow-[0_1px_3px_rgba(87,59,255,0.3)]'
                  : 'text-[#697586] hover:bg-[#f8f9fb] hover:text-[#0b0e15]'
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              My Campaigns
            </button>

            <button
              onClick={() => setActiveView('my-contributions')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeView === 'my-contributions'
                  ? 'bg-[#573bff] text-white shadow-[0_1px_3px_rgba(87,59,255,0.3)]'
                  : 'text-[#697586] hover:bg-[#f8f9fb] hover:text-[#0b0e15]'
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              My Contributions
            </button>

            <button
              onClick={() => setActiveView('faucet')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeView === 'faucet'
                  ? 'bg-[#573bff] text-white shadow-[0_1px_3px_rgba(87,59,255,0.3)]'
                  : 'text-[#697586] hover:bg-[#f8f9fb] hover:text-[#0b0e15]'
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Faucet
            </button>
          </nav>

          {/* Features Section */}
          <div className="mt-8 pt-6 border-t border-[#e3e8ef]">
            <p className="text-xs font-semibold text-[#697586] uppercase tracking-wider mb-3">Features</p>
            <div className="space-y-2.5 text-xs text-[#697586]">
              <div className="flex items-center gap-2">
                <svg className="w-3.5 h-3.5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Secure & Transparent</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-3.5 h-3.5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>0% Platform Fees</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-3.5 h-3.5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Instant Withdrawals</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-3.5 h-3.5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Smart Contract Powered</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 ml-64">
        {/* Top Bar */}
        <header className="bg-white/80 backdrop-blur-md border-b border-[#e3e8ef] sticky top-0 z-40 shadow-[0_1px_0_0_rgba(0,0,0,0.02)]">
          <div className="px-6 py-3.5 flex justify-between items-center">
            <h2 className="text-base font-semibold text-[#0b0e15] tracking-tight">
              {activeView === 'donate' && 'Campaigns'}
              {activeView === 'my-campaigns' && 'My Campaigns'}
              {activeView === 'my-contributions' && 'My Contributions'}
              {activeView === 'faucet' && 'Faucet'}
            </h2>
            <ConnectButton />
          </div>
        </header>

        {/* Main Content */}
        <main className="p-6">
          {activeView === 'donate' ? (
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Campaigns List */}
              <VaultList />
            </div>
          ) : activeView === 'my-contributions' ? (
            <div className="max-w-7xl mx-auto">
              <MyContributionsList />
            </div>
          ) : activeView === 'faucet' ? (
            <div className="max-w-7xl mx-auto">
              <FaucetClaim />
            </div>
          ) : (
            <div className="max-w-7xl mx-auto">
              <MyCampaignsList />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
