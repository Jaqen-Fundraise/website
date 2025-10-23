import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useSimulateContract } from 'wagmi'
import { CONTRACTS } from '@/lib/contracts'
import { useState } from 'react'

export function useCreateVault() {
  const [args, setArgs] = useState<[string, string, bigint] | undefined>(undefined)

  const { data: simulateData } = useSimulateContract({
    address: CONTRACTS.FundraiseVaultFactory.address,
    abi: CONTRACTS.FundraiseVaultFactory.abi,
    functionName: 'createVault',
    args,
    query: {
      enabled: !!args,
    },
  })

  const { writeContract, data: hash, ...rest } = useWriteContract()

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash })

  const createVault = (projectName: string, projectDesc: string, expectedFundUsdc: bigint) => {
    setArgs([projectName, projectDesc, expectedFundUsdc])
    if (simulateData?.request) {
      writeContract(simulateData.request)
    } else {
      // Fallback to direct write if simulation not ready
      writeContract({
        address: CONTRACTS.FundraiseVaultFactory.address,
        abi: CONTRACTS.FundraiseVaultFactory.abi,
        functionName: 'createVault',
        args: [projectName, projectDesc, expectedFundUsdc],
      })
    }
  }

  return {
    createVault,
    hash,
    isConfirming,
    isConfirmed,
    ...rest,
  }
}

export function useGetVaults() {
  return useReadContract({
    address: CONTRACTS.FundraiseVaultFactory.address,
    abi: CONTRACTS.FundraiseVaultFactory.abi,
    functionName: 'getVaults',
  })
}

export function useGetVaultOwner(vaultAddress: `0x${string}` | undefined) {
  return useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'owner',
  })
}
