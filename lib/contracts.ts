import FundraiseVaultABI from './abis/FundraiseVault.json'
import FundraiseVaultFactoryABI from './abis/FundraiseVaultFactory.json'
import ERC20ABI from './abis/ERC20.json'

// Update these addresses after deploying to Base Sepolia
export const CONTRACTS = {
  FundraiseVaultFactory: {
    address: '0xDaDB3e82D4Fd2Dbf94A53Af50A2C64d0c511322D' as `0x${string}`,
    abi: FundraiseVaultFactoryABI,
  },
  FundraiseVault: {
    abi: FundraiseVaultABI,
  },
  MockUSDC: {
    address: '0x4dE0E7554DC88Dd10CCecAd2b66E128d598E31E9' as `0x${string}`,
    abi: ERC20ABI,
  },
} as const

export const CHAINLINK_PRICE_FEEDS = {
  ETH_USD: '0x4aDC67696bA383F43DD60A9e78F2C97Fbbfc7cb1' as `0x${string}`,
  USDC_USD: '0xd30e2101a97dcbAeBCBC04F14C3f624E67A35165' as `0x${string}`,
} as const

export const TOKENS = {
  // Base Sepolia USDC - Update with actual testnet USDC address
  USDC: '0x4dE0E7554DC88Dd10CCecAd2b66E128d598E31E9' as `0x${string}`,
} as const
