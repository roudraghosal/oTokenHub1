'use client'

import { useMemo } from 'react'
import { ethers } from 'ethers'

interface PoolData {
    totalDeposits: ethers.BigNumber
    prizeAmount: ethers.BigNumber
    numberOfDepositors: number
    drawFrequency: number
}

interface OddsCalculatorProps {
    depositAmount: string
    poolData: PoolData | null
}

export default function OddsCalculator({ depositAmount, poolData }: OddsCalculatorProps) {

    const calculations = useMemo(() => {
        if (!depositAmount || !poolData || parseFloat(depositAmount) <= 0) {
            return null
        }

        const userDeposit = parseFloat(depositAmount)
        const totalDeposits = parseFloat(ethers.utils.formatEther(poolData.totalDeposits))
        const weeklyPrize = parseFloat(ethers.utils.formatEther(poolData.prizeAmount))

        // Calculate user's share of the pool
        const userShare = userDeposit / (totalDeposits + userDeposit)

        // Odds of winning (simplified - actual PoolTogether uses more complex probability)
        const oddsOfWinning = userShare * 100

        // Expected annual return calculation
        const weeklyExpectedReturn = weeklyPrize * userShare
        const annualExpectedReturn = weeklyExpectedReturn * 52
        const expectedAPY = (annualExpectedReturn / userDeposit) * 100

        // Break down odds into more readable format
        const oddsRatio = totalDeposits / userDeposit

        return {
            userShare: userShare * 100,
            oddsOfWinning,
            expectedAPY,
            weeklyExpectedReturn,
            annualExpectedReturn,
            oddsRatio,
            userDeposit,
            totalPoolSize: totalDeposits + userDeposit
        }
    }, [depositAmount, poolData])

    if (!calculations) {
        return (
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">📊 Winning Odds & APY</h3>
                <p className="text-gray-400 text-center py-8">
                    Enter a deposit amount to see your winning odds and expected returns
                </p>
            </div>
        )
    }

    return (
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <h3 className="text-xl font-bold text-white mb-6">📊 Winning Odds & APY</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Odds Section */}
                <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-purple-400">🎯 Your Winning Odds</h4>

                    <div className="bg-black/20 rounded-lg p-4 space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-300 text-sm">Pool Share:</span>
                            <span className="text-white font-bold">
                                {calculations.userShare.toFixed(4)}%
                            </span>
                        </div>

                        <div className="flex justify-between items-center">
                            <span className="text-gray-300 text-sm">Win Probability:</span>
                            <span className="text-green-400 font-bold text-lg">
                                {calculations.oddsOfWinning.toFixed(4)}%
                            </span>
                        </div>

                        <div className="flex justify-between items-center">
                            <span className="text-gray-300 text-sm">Odds Ratio:</span>
                            <span className="text-blue-400 font-medium">
                                1 in {Math.round(calculations.oddsRatio).toLocaleString()}
                            </span>
                        </div>
                    </div>

                    {/* Visual Odds Representation */}
                    <div className="bg-black/20 rounded-lg p-4">
                        <div className="text-xs text-gray-400 mb-2">Your portion of the pool:</div>
                        <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-1000 ease-out"
                                style={{ width: `${Math.min(calculations.userShare, 100)}%` }}
                            ></div>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                            {calculations.userShare.toFixed(6)}% of total pool
                        </div>
                    </div>
                </div>

                {/* APY Section */}
                <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-green-400">💰 Expected Returns</h4>

                    <div className="bg-black/20 rounded-lg p-4 space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-300 text-sm">Weekly Expected:</span>
                            <span className="text-white font-bold">
                                ${calculations.weeklyExpectedReturn.toFixed(2)}
                            </span>
                        </div>

                        <div className="flex justify-between items-center">
                            <span className="text-gray-300 text-sm">Annual Expected:</span>
                            <span className="text-green-400 font-bold">
                                ${calculations.annualExpectedReturn.toFixed(2)}
                            </span>
                        </div>

                        <div className="flex justify-between items-center">
                            <span className="text-gray-300 text-sm">Expected APY:</span>
                            <span className="text-green-400 font-bold text-lg">
                                {calculations.expectedAPY.toFixed(2)}%
                            </span>
                        </div>
                    </div>

                    {/* APY Comparison */}
                    <div className="bg-gradient-to-r from-green-500/10 to-blue-500/10 border border-green-500/20 rounded-lg p-4">
                        <div className="text-xs text-gray-400 mb-2">APY Comparison:</div>
                        <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-300">Traditional Savings:</span>
                                <span className="text-gray-400">~0.5%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-300">DeFi Staking:</span>
                                <span className="text-blue-400">~4-8%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-green-400">Your PoolTogether APY:</span>
                                <span className="text-green-400 font-bold">
                                    {calculations.expectedAPY.toFixed(2)}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Risk Information */}
            <div className="mt-6 bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                <h5 className="text-blue-400 font-medium mb-2">🛡️ No-Loss Protocol</h5>
                <p className="text-xs text-gray-300">
                    Your ${calculations.userDeposit} deposit is always safe. Only the yield is used for prizes.
                    You can withdraw your principal at any time.
                </p>
            </div>

            {/* Additional Stats */}
            <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
                <div className="bg-black/20 rounded p-3 text-center">
                    <div className="text-gray-400">Your Deposit</div>
                    <div className="text-white font-bold">${calculations.userDeposit}</div>
                </div>
                <div className="bg-black/20 rounded p-3 text-center">
                    <div className="text-gray-400">New Pool Size</div>
                    <div className="text-white font-bold">
                        ${calculations.totalPoolSize.toLocaleString()}
                    </div>
                </div>
            </div>
        </div>
    )
}
