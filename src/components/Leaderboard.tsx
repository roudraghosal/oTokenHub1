'use client'

import { useState, useEffect } from 'react'
// import { useQuery, gql } from '@apollo/client'

// Mock GraphQL query for PoolTogether data
// const GET_LEADERBOARD_DATA = gql`
//   query GetLeaderboardData {
//     accounts(first: 10, orderBy: balance, orderDirection: desc) {
//       id
//       balance
//       winningCount
//       totalDeposited
//     }
//     draws(first: 5, orderBy: timestamp, orderDirection: desc) {
//       id
//       winningAddress
//       prize
//       timestamp
//     }
//   }
// `

// Mock data since we don't have real subgraph access in demo
const mockLeaderboardData = {
    topWinners: [
        { address: '0x742d35Cc6075C2532C2a14a5DD8A', amount: '12,450', wins: 8 },
        { address: '0x8ba1f109551bD432803012645Hac', amount: '8,920', wins: 6 },
        { address: '0x1b46eAd6aD9F56b315ff2F7f2e', amount: '7,340', wins: 5 },
        { address: '0x4C4a4db8D3fE926b5e6B1234b', amount: '6,180', wins: 4 },
        { address: '0x9f8A1b23c4d56e78f901234a5', amount: '5,220', wins: 3 },
    ],
    biggestDeposits: [
        { address: '0x1a2b3c4d5e6f7890abcdef1234', amount: '50,000', timestamp: '2 hours ago' },
        { address: '0x9876543210abcdef1234567890', amount: '35,500', timestamp: '5 hours ago' },
        { address: '0xabcdef1234567890abcdef1234', amount: '28,750', timestamp: '1 day ago' },
        { address: '0x555666777888999aaabbbcccd', amount: '22,100', timestamp: '2 days ago' },
        { address: '0x123abc456def789012345678', amount: '18,900', timestamp: '3 days ago' },
    ],
    consistentDepositors: [
        { address: '0xef1234567890abcdef123456', deposits: 156, total: '45,200', avg: '290' },
        { address: '0x789012345678901234567890', deposits: 134, total: '38,900', avg: '290' },
        { address: '0xabcd1234567890abcdef1234', deposits: 128, total: '35,600', avg: '278' },
        { address: '0x567890abcdef1234567890ab', deposits: 98, total: '28,400', avg: '290' },
        { address: '0x234567890abcdef123456789', deposits: 87, total: '24,700', avg: '284' },
    ]
}

export default function Leaderboard() {
    const [activeTab, setActiveTab] = useState<'winners' | 'deposits' | 'consistent'>('winners')
    const [isLoading, setIsLoading] = useState(true)

    // Simulate loading
    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 1000)
        return () => clearTimeout(timer)
    }, [])

    const formatAddress = (address: string) => {
        return `${address.slice(0, 6)}...${address.slice(-4)}`
    }

    const tabs = [
        { key: 'winners', label: '🏆 Top Winners', count: mockLeaderboardData.topWinners.length },
        { key: 'deposits', label: '💰 Biggest Deposits', count: mockLeaderboardData.biggestDeposits.length },
        { key: 'consistent', label: '⭐ Most Consistent', count: mockLeaderboardData.consistentDepositors.length },
    ]

    if (isLoading) {
        return (
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-6">📈 Leaderboard</h3>
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="bg-black/20 rounded-lg p-4 animate-pulse">
                            <div className="flex justify-between items-center">
                                <div className="h-4 bg-gray-600 rounded w-1/3"></div>
                                <div className="h-4 bg-gray-600 rounded w-1/4"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <h3 className="text-xl font-bold text-white mb-6">📈 Leaderboard</h3>

            {/* Tabs */}
            <div className="flex space-x-1 bg-black/20 rounded-lg p-1 mb-6">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key as 'winners' | 'deposits' | 'consistent')}
                        className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-all duration-200 ${activeTab === tab.key
                                ? 'bg-purple-500 text-white'
                                : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        <div>{tab.label}</div>
                        <div className="text-xs opacity-75">({tab.count})</div>
                    </button>
                ))}
            </div>

            {/* Top Winners Tab */}
            {activeTab === 'winners' && (
                <div className="space-y-3">
                    <div className="text-sm text-gray-400 mb-4">
                        Users with the most prize wins
                    </div>
                    {mockLeaderboardData.topWinners.map((winner, index) => (
                        <div key={winner.address} className="bg-black/20 rounded-lg p-4 hover:bg-black/30 transition-colors">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${index === 0 ? 'bg-yellow-500 text-black' :
                                            index === 1 ? 'bg-gray-400 text-black' :
                                                index === 2 ? 'bg-amber-600 text-white' :
                                                    'bg-purple-500/20 text-purple-400'
                                        }`}>
                                        {index + 1}
                                    </div>
                                    <div>
                                        <div className="text-white font-medium">
                                            {formatAddress(winner.address)}
                                        </div>
                                        <div className="text-xs text-gray-400">
                                            {winner.wins} wins
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-green-400 font-bold">
                                        ${winner.amount}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        total won
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Biggest Deposits Tab */}
            {activeTab === 'deposits' && (
                <div className="space-y-3">
                    <div className="text-sm text-gray-400 mb-4">
                        Largest recent deposits
                    </div>
                    {mockLeaderboardData.biggestDeposits.map((deposit, index) => (
                        <div key={deposit.address} className="bg-black/20 rounded-lg p-4 hover:bg-black/30 transition-colors">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center text-sm font-bold text-blue-400">
                                        {index + 1}
                                    </div>
                                    <div>
                                        <div className="text-white font-medium">
                                            {formatAddress(deposit.address)}
                                        </div>
                                        <div className="text-xs text-gray-400">
                                            {deposit.timestamp}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-blue-400 font-bold">
                                        ${deposit.amount}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        deposited
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Most Consistent Tab */}
            {activeTab === 'consistent' && (
                <div className="space-y-3">
                    <div className="text-sm text-gray-400 mb-4">
                        Most frequent depositors
                    </div>
                    {mockLeaderboardData.consistentDepositors.map((depositor, index) => (
                        <div key={depositor.address} className="bg-black/20 rounded-lg p-4 hover:bg-black/30 transition-colors">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center text-sm font-bold text-green-400">
                                        {index + 1}
                                    </div>
                                    <div>
                                        <div className="text-white font-medium">
                                            {formatAddress(depositor.address)}
                                        </div>
                                        <div className="text-xs text-gray-400">
                                            {depositor.deposits} deposits
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-green-400 font-bold">
                                        ${depositor.total}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        avg: ${depositor.avg}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Data Source Info */}
            <div className="mt-6 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>📊 Data from The Graph</span>
                    <span>Updated 2 min ago</span>
                </div>
            </div>
        </div>
    )
}
