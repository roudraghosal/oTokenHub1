'use client'

import { useState, useEffect, useMemo } from 'react'
import { ethers } from 'ethers'

interface NFTBadgeProps {
    account: string
    provider: ethers.providers.Web3Provider | null
    hasDeposited: boolean
}

interface BadgeType {
    id: number
    name: string
    description: string
    image: string
    requirement: string
    rarity: string
    color: string
}

// Simple ERC721 ABI for minting
const NFT_ABI = [
    'function mint(address to, uint256 tokenId) public',
    'function balanceOf(address owner) view returns (uint256)',
    'function tokenURI(uint256 tokenId) view returns (string)',
    'function ownerOf(uint256 tokenId) view returns (address)'
]

export default function NFTBadge({ account, provider, hasDeposited }: NFTBadgeProps) {
    const [isMinting, setIsMinting] = useState(false)
    const [mintStatus, setMintStatus] = useState<'idle' | 'success' | 'error'>('idle')
    const [nftBalance, setNftBalance] = useState<number>(0)
    const [availableBadges, setAvailableBadges] = useState<BadgeType[]>([])

    // Mock NFT contract address
    const NFT_CONTRACT_ADDRESS = '0x1234567890abcdef1234567890abcdef12345678'

    // Mock badge types
    const badgeTypes: BadgeType[] = useMemo(() => [
        {
            id: 1,
            name: 'First Deposit',
            description: 'Congratulations on your first PoolTogether deposit!',
            image: '🎯',
            requirement: 'Make your first deposit',
            rarity: 'Common',
            color: 'from-blue-500 to-cyan-500'
        },
        {
            id: 2,
            name: 'High Roller',
            description: 'Deposited over $1,000 in a single transaction',
            image: '💎',
            requirement: 'Deposit > $1,000',
            rarity: 'Rare',
            color: 'from-purple-500 to-pink-500'
        },
        {
            id: 3,
            name: 'Consistent Player',
            description: 'Made 10+ deposits through this dApp',
            image: '⭐',
            requirement: '10+ deposits',
            rarity: 'Epic',
            color: 'from-yellow-500 to-orange-500'
        },
        {
            id: 4,
            name: 'Lucky Winner',
            description: 'Won a PoolTogether prize!',
            image: '🏆',
            requirement: 'Win a prize',
            rarity: 'Legendary',
            color: 'from-green-500 to-emerald-500'
        }
    ], [])

    useEffect(() => {
        if (account && provider) {
            const checkNFTBalance = async () => {
                try {
                    // Mock balance check - in real app, query the actual NFT contract
                    setNftBalance(hasDeposited ? 1 : 0)
                } catch (error) {
                    console.error('Error checking NFT balance:', error)
                }
            }
            checkNFTBalance()
            setAvailableBadges(badgeTypes.slice(0, hasDeposited ? 2 : 1))
        }
    }, [account, provider, hasDeposited, badgeTypes])

    const mintNFT = async () => {
        if (!provider || !account) return

        try {
            setIsMinting(true)
            setMintStatus('idle')

            const signer = provider.getSigner()
            const nftContract = new ethers.Contract(NFT_CONTRACT_ADDRESS, NFT_ABI, signer)

            // Generate unique token ID
            const tokenId = Math.floor(Math.random() * 1000000)

            console.log('Minting NFT badge...')
            const mintTx = await nftContract.mint(account, tokenId)
            await mintTx.wait()

            setMintStatus('success')
            setNftBalance(prev => prev + 1)

            console.log('NFT badge minted successfully!')

        } catch (error) {
            console.error('Minting failed:', error)
            setMintStatus('error')
        } finally {
            setIsMinting(false)
        }
    }

    return (
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <h3 className="text-xl font-bold text-white mb-6">🎖️ NFT Badges</h3>

            {/* Current Balance */}
            <div className="bg-black/20 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center">
                    <span className="text-gray-300">Your NFT Badges:</span>
                    <span className="text-white font-bold text-lg">{nftBalance}</span>
                </div>
            </div>

            {/* Available Badges */}
            <div className="space-y-4">
                <h4 className="text-lg font-semibold text-purple-400">Available Badges</h4>

                {availableBadges.map((badge) => (
                    <div key={badge.id} className={`bg-gradient-to-r ${badge.color} p-[1px] rounded-lg`}>
                        <div className="bg-black/80 rounded-lg p-4">
                            <div className="flex items-start justify-between">
                                <div className="flex items-start space-x-3">
                                    <div className="text-3xl">{badge.image}</div>
                                    <div>
                                        <h5 className="text-white font-semibold">{badge.name}</h5>
                                        <p className="text-gray-300 text-sm mb-2">{badge.description}</p>
                                        <div className="flex items-center space-x-2">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${badge.rarity === 'Common' ? 'bg-gray-500/20 text-gray-400' :
                                                badge.rarity === 'Rare' ? 'bg-purple-500/20 text-purple-400' :
                                                    badge.rarity === 'Epic' ? 'bg-yellow-500/20 text-yellow-400' :
                                                        'bg-green-500/20 text-green-400'
                                                }`}>
                                                {badge.rarity}
                                            </span>
                                            <span className="text-xs text-gray-400">{badge.requirement}</span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => mintNFT()}
                                    disabled={isMinting || !hasDeposited}
                                    className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 disabled:from-gray-500 disabled:to-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:cursor-not-allowed"
                                >
                                    {isMinting ? (
                                        <div className="flex items-center space-x-2">
                                            <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            <span>Minting...</span>
                                        </div>
                                    ) : hasDeposited ? (
                                        'Mint Badge'
                                    ) : (
                                        'Deposit First'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Status Messages */}
            {mintStatus === 'success' && (
                <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-3 mt-4">
                    <p className="text-green-400 text-sm">
                        ✅ NFT Badge minted successfully! Check your wallet.
                    </p>
                </div>
            )}

            {mintStatus === 'error' && (
                <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-3 mt-4">
                    <p className="text-red-400 text-sm">
                        ❌ Minting failed. Please try again.
                    </p>
                </div>
            )}

            {/* Coming Soon Badges */}
            <div className="mt-6 pt-4 border-t border-white/10">
                <h5 className="text-sm font-medium text-gray-400 mb-3">Coming Soon</h5>
                <div className="grid grid-cols-2 gap-2">
                    {badgeTypes.slice(2).map((badge) => (
                        <div key={badge.id} className="bg-black/20 rounded-lg p-3 opacity-50">
                            <div className="flex items-center space-x-2">
                                <span className="text-lg">{badge.image}</span>
                                <div>
                                    <div className="text-white text-xs font-medium">{badge.name}</div>
                                    <div className="text-gray-400 text-xs">{badge.requirement}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Info */}
            <div className="mt-4 bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
                <p className="text-xs text-blue-300">
                    💡 NFT badges are minted for free when you deposit through this dApp.
                    They serve as proof of participation and unlock future benefits!
                </p>
            </div>
        </div>
    )
}
