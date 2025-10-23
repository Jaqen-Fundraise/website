'use client'

import Image from 'next/image'
import { ConnectButton as RainbowConnectButton } from '@rainbow-me/rainbowkit'

export function ConnectButton() {
  return (
    <RainbowConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
      }) => {
        const ready = mounted
        const connected = ready && account && chain

        return (
          <div
            {...(!ready && {
              'aria-hidden': true,
              style: {
                opacity: 0,
                pointerEvents: 'none',
                userSelect: 'none',
              },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <button
                    onClick={openConnectModal}
                    type="button"
                    className="px-4 py-2 bg-[#573bff] text-white rounded-full hover:bg-[#4a2edb] transition-all duration-200 font-semibold text-sm shadow-[0_2px_8px_rgba(87,59,255,0.3)] hover:shadow-[0_4px_12px_rgba(87,59,255,0.4)]"
                  >
                    Connect Wallet
                  </button>
                )
              }

              if (chain.unsupported) {
                return (
                  <button
                    onClick={openChainModal}
                    type="button"
                    className="px-4 py-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-all duration-200 font-semibold text-sm shadow-[0_2px_8px_rgba(239,68,68,0.3)]"
                  >
                    Wrong network
                  </button>
                )
              }

              return (
                <div className="flex items-center gap-2">
                  <button
                    onClick={openChainModal}
                    type="button"
                    className="flex items-center gap-2 px-3 py-2 bg-white border border-[#e3e8ef] rounded-full hover:bg-[#f8f9fb] transition-all duration-200 text-sm font-medium text-[#0b0e15]"
                  >
                    {chain.hasIcon && (
                      <div className="w-4 h-4 rounded-full overflow-hidden bg-[#f8f9fb]">
                        {chain.iconUrl && (
                          <Image
                            alt={chain.name ?? 'Chain icon'}
                            src={chain.iconUrl}
                            width={16}
                            height={16}
                            className="w-4 h-4"
                          />
                        )}
                      </div>
                    )}
                    {chain.name}
                  </button>

                  <button
                    onClick={openAccountModal}
                    type="button"
                    className="px-4 py-2 bg-white border border-[#e3e8ef] rounded-full hover:bg-[#f8f9fb] transition-all duration-200 font-semibold text-sm text-[#0b0e15]"
                  >
                    {account.displayName}
                  </button>
                </div>
              )
            })()}
          </div>
        )
      }}
    </RainbowConnectButton.Custom>
  )
}
