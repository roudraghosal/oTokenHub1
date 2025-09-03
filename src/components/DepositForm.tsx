'use client'

/*import { useState } from 'react'
import { ethers } from 'ethers'

interface PoolData {
  totalDeposits: ethers.BigNumber
  prizeAmount: ethers.BigNumber
  numberOfDepositors: number
  drawFrequency: number
}

interface DepositFormProps {
    account: string
    provider: ethers.providers.Web3Provider | null
    depositAmount: string
    setDepositAmount: (amount: string) => void
    poolData: PoolData | null
}*/
import { useState } from "react"
import { ethers, BigNumber } from "ethers"


interface PoolData {
    totalDeposits: BigNumber
    prizeAmount: BigNumber
    numberOfDepositors: number
    drawFrequency: number
}


interface DepositFormProps {
    account: string
    provider: ethers.providers.Web3Provider | null
    depositAmount: string
    setDepositAmount: (amount: string) => void
    poolData: PoolData | null
}


export default function DepositForm({
    account,
    provider,
    depositAmount,
    setDepositAmount,
    poolData
}: DepositFormProps) {
    const [isDepositing, setIsDepositing] = useState(false)
    const [depositStatus, setDepositStatus] = useState<'idle' | 'success' | 'error'>('idle')

    // Mock PoolTogether contract address (Polygon USDC pool)
    const POOL_CONTRACT_ADDRESS = '0x19DE635fb3678D8B8154E37d8C9Cdf182Fe84E60'

    // Simplified ERC20 USDC ABI
    const USDC_ABI = [
        'function approve(address spender, uint256 amount) public returns (bool)',
        'function balanceOf(address owner) view returns (uint256)',
        'function decimals() view returns (uint8)'
    ]

    // Simplified PoolTogether ABI
    const POOL_ABI = [
        'function depositTo(address to, uint256 amount) external',
        'function balanceOf(address user) view returns (uint256)'
    ]

    const handleDeposit = async () => {
        if (!provider || !depositAmount || parseFloat(depositAmount) <= 0) return

        try {
            setIsDepositing(true)
            setDepositStatus('idle')

            const signer = provider.getSigner()
            const amount = ethers.utils.parseUnits(depositAmount, 6) // USDC has 6 decimals

            // Mock USDC contract address (Polygon)
            const USDC_ADDRESS = '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174'

            // Create contract instances
            const usdcContract = new ethers.Contract(USDC_ADDRESS, USDC_ABI, signer)
            const poolContract = new ethers.Contract(POOL_CONTRACT_ADDRESS, POOL_ABI, signer)

            // Step 1: Approve USDC spending
            console.log('Approving USDC spending...')
            const approveTx = await usdcContract.approve(POOL_CONTRACT_ADDRESS, amount)
            await approveTx.wait()

            // Step 2: Deposit to PoolTogether
            console.log('Depositing to PoolTogether...')
            const depositTx = await poolContract.depositTo(account, amount)
            await depositTx.wait()

            setDepositStatus('success')
            setDepositAmount('')

            // In a real app, you'd also mint the NFT badge here
            console.log('Deposit successful!')

        } catch (error) {
            console.error('Deposit failed:', error)
            setDepositStatus('error')
        } finally {
            setIsDepositing(false)
        }
    }

    const handleMaxClick = () => {
        // In a real app, fetch actual USDC balance
        setDepositAmount('100') // Mock max amount
    }

    return (
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <h3 className="text-xl font-bold text-white mb-6">💰 Deposit USDC</h3>

            <div className="space-y-4">
                {/* Amount Input */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Deposit Amount (USDC)
                    </label>
                    <div className="relative">
                        <input
                            type="number"
                            value={depositAmount}
                            onChange={(e) => setDepositAmount(e.target.value)}
                            placeholder="0.00"
                            className="w-full bg-black/20 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            step="0.01"
                            min="0"
                        />
                        <button
                            onClick={handleMaxClick}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 px-2 py-1 rounded text-xs transition-colors"
                        >
                            MAX
                        </button>
                    </div>
                </div>

                {/* Pool Info */}
                {poolData && (
                    <div className="bg-black/20 rounded-lg p-4 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Total Pool Deposits:</span>
                            <span className="text-white font-medium">
                                {ethers.utils.formatEther(poolData.totalDeposits)} USDC
                            </span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Weekly Prize:</span>
                            <span className="text-green-400 font-medium">
                                {ethers.utils.formatEther(poolData.prizeAmount)} USDC
                            </span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Total Depositors:</span>
                            <span className="text-white font-medium">
                                {poolData.numberOfDepositors.toLocaleString()}
                            </span>
                        </div>
                    </div>
                )}

                {/* Status Messages */}
                {depositStatus === 'success' && (
                    <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-3">
                        <p className="text-green-400 text-sm">
                            ✅ Deposit successful! Your NFT badge will be minted shortly.
                        </p>
                    </div>
                )}

                {depositStatus === 'error' && (
                    <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-3">
                        <p className="text-red-400 text-sm">
                            ❌ Deposit failed. Please try again or check your wallet.
                        </p>
                    </div>
                )}

                {/* Deposit Button */}
                <button
                    onClick={handleDeposit}
                    disabled={!depositAmount || parseFloat(depositAmount) <= 0 || isDepositing}
                    className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 disabled:from-gray-500 disabled:to-gray-600 text-white py-3 rounded-lg font-medium transition-all duration-200 disabled:cursor-not-allowed"
                >
                    {isDepositing ? (
                        <div className="flex items-center justify-center space-x-2">
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            <span>Depositing...</span>
                        </div>
                    ) : (
                        'Deposit & Enter Pool'
                    )}
                </button>

                {/* Disclaimer */}
                <p className="text-xs text-gray-400 text-center">
                    This is a demo. No real transactions will be executed.
                </p>
            </div>
        </div>
    )
}
