'use client'

import { useState, useEffect } from 'react'
import WalletConnect from '@/components/WalletConnect'
import DepositForm from '@/components/DepositForm'
import OddsCalculator from '@/components/OddsCalculator'
import Leaderboard from '@/components/Leaderboard'
import NFTBadge from '@/components/NFTBadge'
import { ethers } from 'ethers'

interface PoolData {
  totalDeposits: ethers.BigNumber
  prizeAmount: ethers.BigNumber
  numberOfDepositors: number
  drawFrequency: number
}

export default function Home() {
  const [account, setAccount] = useState<string>('')
  const [provider, setProvider] = useState<ethers.providers.Web3Provider | null>(null)
  const [depositAmount, setDepositAmount] = useState<string>('')
  const [poolData, setPoolData] = useState<PoolData | null>(null)

  // Mock pool data - in real app, fetch from PoolTogether contracts
  useEffect(() => {
    setPoolData({
      totalDeposits: ethers.utils.parseEther('1000000'), // 1M USDC
      prizeAmount: ethers.utils.parseEther('10000'), // 10K USDC weekly prize
      numberOfDepositors: 5000,
      drawFrequency: 7 * 24 * 60 * 60, // Weekly in seconds
    })
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"></div>
              <h1 className="text-2xl font-bold text-white">PoolTogether dApp</h1>
            </div>
            <WalletConnect
              account={account}
              setAccount={setAccount}
              setProvider={setProvider}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!account ? (
          /* Welcome Screen */
          <div className="text-center py-20">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-5xl font-bold text-white mb-6">
                Win Big with <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">PoolTogether</span>
              </h2>
              <p className="text-xl text-gray-300 mb-8">
                Deposit your tokens for a chance to win prizes while never losing your principal.
                Get NFT badges for participating through our dApp!
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mb-4 mx-auto">
                    <span className="text-white font-bold">💰</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">No Loss</h3>
                  <p className="text-gray-300">Your principal is always safe. Only the interest goes to prizes.</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mb-4 mx-auto">
                    <span className="text-white font-bold">🏆</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">Win Prizes</h3>
                  <p className="text-gray-300">Regular draws with substantial prizes funded by yield.</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mb-4 mx-auto">
                    <span className="text-white font-bold">🎖️</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">NFT Badges</h3>
                  <p className="text-gray-300">Earn exclusive NFT badges for depositing through our dApp.</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Connected App Interface */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Deposit Form & Odds */}
            <div className="lg:col-span-2 space-y-6">
              <DepositForm
                account={account}
                provider={provider}
                depositAmount={depositAmount}
                setDepositAmount={setDepositAmount}
                poolData={poolData}
              />

              <OddsCalculator
                depositAmount={depositAmount}
                poolData={poolData}
              />

              <NFTBadge
                account={account}
                provider={provider}
                hasDeposited={false} // Track this based on successful deposits
              />
            </div>

            {/* Right Column - Leaderboard */}
            <div className="space-y-6">
              <Leaderboard />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-black/20 backdrop-blur-sm border-t border-white/10 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-400">
            <p>&copy; 2025 PoolTogether dApp. Built with ❤️ for the community.</p>
            <p className="mt-2 text-sm">This is a demo application for educational purposes.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
