# Jaqen dApp

A decentralized fundraising platform built with Next.js, wagmi, viem, and RainbowKit on Base Sepolia network.

## Features

- Create fundraise vaults with project details and funding goals
- Deposit ETH or USDC tokens to support projects
- Real-time funding progress tracking with Chainlink price feeds
- Vault owners can collect funds
- Built with RainbowKit for seamless wallet connection

## Prerequisites

- Node.js 18+ and npm
- MetaMask or other Web3 wallet
- Base Sepolia testnet ETH (get from [Base Sepolia Faucet](https://www.coinbase.com/faucets/base-ethereum-goerli-faucet))

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

   Get a WalletConnect Project ID from [https://cloud.walletconnect.com/](https://cloud.walletconnect.com/) and add it to `.env.local`:
   ```
   NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here
   ```

3. **Update contract address:**

   After deploying the FundraiseVaultFactory contract to Base Sepolia, update the address in `lib/contracts.ts`:
   ```typescript
   export const CONTRACTS = {
     FundraiseVaultFactory: {
       address: '0xYourDeployedFactoryAddress' as `0x${string}`,
       abi: FundraiseVaultFactoryABI,
     },
     // ...
   }
   ```

## Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build

Build the production application:

```bash
npm run build
npm start
```

## Project Structure

```
frontend/
├── app/                      # Next.js app router
│   ├── layout.tsx           # Root layout with providers
│   └── page.tsx             # Home page
├── components/              # React components
│   ├── connect-button.tsx   # RainbowKit wallet connect
│   ├── create-vault-form.tsx # Form to create new vaults
│   ├── vault-card.tsx       # Individual vault display
│   ├── vault-list.tsx       # List of all vaults
│   └── providers.tsx        # Wagmi & RainbowKit providers
├── hooks/                   # Custom React hooks
│   ├── useFundraiseFactory.ts # Factory contract hooks
│   └── useFundraiseVault.ts   # Vault contract hooks
└── lib/                     # Configuration & utilities
    ├── wagmi.ts            # Wagmi & RainbowKit config
    ├── contracts.ts        # Contract addresses & ABIs
    └── abis/               # Contract ABI JSON files
```

## Smart Contracts

The app integrates with two main contracts:

1. **FundraiseVaultFactory**: Creates new fundraise vaults
2. **FundraiseVault**: Individual vault for fundraising with:
   - ETH and USDC deposits
   - Chainlink price feed integration
   - Owner fund collection

## Network

- **Chain**: Base Sepolia (Chain ID: 84532)
- **RPC**: Public Base Sepolia RPC
- **Price Feeds**:
  - ETH/USD: `0x4aDC67696bA383F43DD60A9e78F2C97Fbbfc7cb1`
  - USDC/USD: `0xd30e2101a97dcbAeBCBC04F14C3f624E67A35165`

## Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Wagmi** - React hooks for Ethereum
- **Viem** - TypeScript Ethereum library
- **RainbowKit** - Wallet connection UI
- **TanStack Query** - Async state management
- **Tailwind CSS** - Styling
