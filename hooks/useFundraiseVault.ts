import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useAccount } from 'wagmi'
import { CONTRACTS } from '@/lib/contracts'
import { parseEther } from 'viem'
import ERC20_ABI from '@/lib/abis/ERC20.json'

export function useVaultInfo(vaultAddress: `0x${string}`) {
  const projectName = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'projectName',
  })

  const projectDesc = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'projectDesc',
  })

  const expectedFundUsdc = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'expectedFundUsdc',
  })

  const lackAmount = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'getLackAmount',
  })

  const totalAcumulatedEthFunds = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'totalAcumulatedEthFunds',
  })

  const totalAcumulatedFunds = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'totalAcumulatedFunds',
  })

  const totalEthFunds = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'totalEthFunds',
  })

  const totalFunds = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'totalFunds',
  })

  const usdcAddress = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'usdc',
  })

  const ethToUsdcValue = useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'calculateEthToUsdc',
    args: totalAcumulatedEthFunds.data ? [totalAcumulatedEthFunds.data] : undefined,
  })

  const totalRaisedUsdc: bigint = 
    (totalAcumulatedFunds.data as bigint || 0n) + 
    (ethToUsdcValue.data as bigint || 0n)

  const refetch = () => {
    projectName.refetch()
    projectDesc.refetch()
    expectedFundUsdc.refetch()
    lackAmount.refetch()
    totalAcumulatedEthFunds.refetch()
    totalAcumulatedFunds.refetch()
    totalEthFunds.refetch()
    totalFunds.refetch()
    usdcAddress.refetch()
    ethToUsdcValue.refetch()
  }

  return {
    projectName: projectName.data as string,
    projectDesc: projectDesc.data as string,
    expectedFundUsdc: expectedFundUsdc.data as bigint,
    lackAmount: lackAmount.data as bigint,
    totalAcumulatedEthFunds: totalAcumulatedEthFunds.data as bigint,
    totalAcumulatedFunds: totalAcumulatedFunds.data as bigint,
    totalEthFunds: totalEthFunds.data as bigint,
    totalFunds: totalFunds.data as bigint,
    usdcAddress: usdcAddress.data as `0x${string}`,
    ethToUsdcValue: ethToUsdcValue.data as bigint,
    totalRaisedUsdc,
    isLoading: projectName.isLoading || projectDesc.isLoading || expectedFundUsdc.isLoading || totalEthFunds.isLoading || totalFunds.isLoading,
    refetch,
  }
}

export function useDepositEth(vaultAddress: `0x${string}`) {
  const { writeContract, data: hash, isPending, ...rest } = useWriteContract()

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash })

  const deposit = (amount: string) => {
    const value = parseEther(amount)
    writeContract({
      address: vaultAddress,
      abi: CONTRACTS.FundraiseVault.abi,
      functionName: 'depositEth',
      value,
    })
  }

  return {
    deposit,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    ...rest,
  }
}

export function useDepositToken(vaultAddress: `0x${string}`) {
  const { writeContract, data: hash, isPending, ...rest } = useWriteContract()

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash })

  const deposit = (tokenAddress: `0x${string}`, amount: bigint) => {
    writeContract({
      address: vaultAddress,
      abi: CONTRACTS.FundraiseVault.abi,
      functionName: 'deposit',
      args: [tokenAddress, amount],
    })
  }

  return {
    deposit,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    ...rest,
  }
}

export function useCollectEthFund(vaultAddress: `0x${string}`) {
  const { writeContract, data: hash, isPending, ...rest } = useWriteContract()

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash })

  const collect = (collectAmount: bigint) => {
    writeContract({
      address: vaultAddress,
      abi: CONTRACTS.FundraiseVault.abi,
      functionName: 'collectEthFund',
      args: [collectAmount],
    })
  }

  return {
    collect,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    ...rest,
  }
}

export function useCollectFund(vaultAddress: `0x${string}`) {
  const { writeContract, data: hash, isPending, ...rest } = useWriteContract()

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash })

  const collect = (tokenAddress: `0x${string}`, amount: bigint) => {
    writeContract({
      address: vaultAddress,
      abi: CONTRACTS.FundraiseVault.abi,
      functionName: 'collectFund',
      args: [tokenAddress, amount],
    })
  }

  return {
    collect,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    ...rest,
  }
}

export function useTokenApproval(tokenAddress: `0x${string}`, spenderAddress: `0x${string}`) {
  const { address: userAddress } = useAccount()
  const { writeContract, data: hash, isPending, ...rest } = useWriteContract()

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash })

  const allowance = useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: userAddress ? [userAddress, spenderAddress] : undefined,
  })

  const approve = (amount: bigint) => {
    writeContract({
      address: tokenAddress,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [spenderAddress, amount],
    })
  }

  return {
    approve,
    allowance: allowance.data as bigint | undefined,
    refetchAllowance: allowance.refetch,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    ...rest,
  }
}

export function useUserContribution(vaultAddress: `0x${string}` | undefined, userAddress: `0x${string}` | undefined) {
  return useReadContract({
    address: vaultAddress,
    abi: CONTRACTS.FundraiseVault.abi,
    functionName: 'contributeOf',
    args: userAddress ? [userAddress] : undefined,
  })
}
