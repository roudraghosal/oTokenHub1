import { ethers } from 'ethers'

// Contract addresses (these would be the deployed contract addresses)
export const CONTRACTS = {
    // Polygon Mainnet addresses (examples)
    USDC: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
    POOLTOGETHER_USDC: '0x19DE635fb3678D8B8154E37d8C9Cdf182Fe84E60',
    NFT_BADGES: '0x1234567890abcdef1234567890abcdef12345678', // Would be deployed contract

    // Ethereum Mainnet (alternative)
    USDC_ETH: '0xA0b86a33E6417c66d0B7F2B1D1B95b5f1F3d4b4e',
    POOLTOGETHER_ETH: '0x0000000000000000000000000000000000000000'
}

// Simplified contract ABIs
export const ABIS = {
    ERC20: [
        'function approve(address spender, uint256 amount) public returns (bool)',
        'function balanceOf(address owner) view returns (uint256)',
        'function decimals() view returns (uint8)',
        'function transfer(address to, uint256 amount) public returns (bool)',
        'function allowance(address owner, address spender) view returns (uint256)'
    ],

    PoolTogether: [
        'function depositTo(address to, uint256 amount) external',
        'function withdrawFrom(address from, uint256 amount) external returns (uint256)',
        'function balanceOf(address user) view returns (uint256)',
        'function totalSupply() view returns (uint256)',
        'function getAccountedBalance() view returns (uint256)',
        'function getPrizePool() view returns (address)'
    ],

    PrizePool: [
        'function currentPrize() view returns (uint256)',
        'function numberOfWinners() view returns (uint256)',
        'function drawPeriodSeconds() view returns (uint256)',
        'function reserveRegistry() view returns (address)'
    ],

    NFTBadges: [
        'function mintBadge(address to, uint8 badgeType, uint256 depositAmount) external',
        'function recordDeposit(address depositor, uint256 amount) external',
        'function recordWin(address winner) external',
        'function getBadgeData(uint256 tokenId) view returns (tuple(uint8 badgeType, uint256 timestamp, uint256 depositAmount, address depositor))',
        'function getUserBadges(address user) view returns (uint8[])',
        'function hasBadge(address user, uint8 badgeType) view returns (bool)',
        'function balanceOf(address owner) view returns (uint256)',
        'function tokenURI(uint256 tokenId) view returns (string)'
    ]
}

// Badge types enum
export enum BadgeType {
    FirstDeposit = 0,
    HighRoller = 1,
    ConsistentPlayer = 2,
    LuckyWinner = 3
}

// Network configurations
export const NETWORKS = {
    polygon: {
        chainId: 137,
        name: 'Polygon Mainnet',
        rpcUrl: 'https://polygon-rpc.com',
        explorer: 'https://polygonscan.com'
    },
    mumbai: {
        chainId: 80001,
        name: 'Polygon Mumbai Testnet',
        rpcUrl: 'https://rpc-mumbai.maticvigil.com',
        explorer: 'https://mumbai.polygonscan.com'
    },
    ethereum: {
        chainId: 1,
        name: 'Ethereum Mainnet',
        rpcUrl: 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY',
        explorer: 'https://etherscan.io'
    }
}

/**
 * Get the user's USDC balance
 */
export async function getUSDCBalance(
    provider: ethers.providers.Web3Provider,
    address: string
): Promise<string> {
    try {
        const usdcContract = new ethers.Contract(CONTRACTS.USDC, ABIS.ERC20, provider)
        const balance = await usdcContract.balanceOf(address)
        return ethers.utils.formatUnits(balance, 6) // USDC has 6 decimals
    } catch (error) {
        console.error('Error getting USDC balance:', error)
        return '0'
    }
}

/**
 * Get user's PoolTogether balance
 */
export async function getPoolTogetherBalance(
    provider: ethers.providers.Web3Provider,
    address: string
): Promise<string> {
    try {
        const poolContract = new ethers.Contract(CONTRACTS.POOLTOGETHER_USDC, ABIS.PoolTogether, provider)
        const balance = await poolContract.balanceOf(address)
        return ethers.utils.formatUnits(balance, 6)
    } catch (error) {
        console.error('Error getting PoolTogether balance:', error)
        return '0'
    }
}

/**
 * Get current prize amount
 */
export async function getCurrentPrize(): Promise<string> {
    try {
        // This would need the actual prize pool contract
        // For demo, return mock data
        return '10000' // $10,000 USDC
    } catch (error) {
        console.error('Error getting current prize:', error)
        return '0'
    }
}

/**
 * Get total pool deposits
 */
export async function getTotalPoolDeposits(
    provider: ethers.providers.Web3Provider
): Promise<string> {
    try {
        const poolContract = new ethers.Contract(CONTRACTS.POOLTOGETHER_USDC, ABIS.PoolTogether, provider)
        const totalSupply = await poolContract.totalSupply()
        return ethers.utils.formatUnits(totalSupply, 6)
    } catch (error) {
        console.error('Error getting total pool deposits:', error)
        return '1000000' // Mock: 1M USDC
    }
}

/**
 * Approve USDC spending
 */
export async function approveUSDC(
    provider: ethers.providers.Web3Provider,
    amount: string
): Promise<ethers.ContractTransaction> {
    const signer = provider.getSigner()
    const usdcContract = new ethers.Contract(CONTRACTS.USDC, ABIS.ERC20, signer)
    const amountWei = ethers.utils.parseUnits(amount, 6)

    return await usdcContract.approve(CONTRACTS.POOLTOGETHER_USDC, amountWei)
}

/**
 * Deposit to PoolTogether
 */
export async function depositToPoolTogether(
    provider: ethers.providers.Web3Provider,
    amount: string,
    userAddress: string
): Promise<ethers.ContractTransaction> {
    const signer = provider.getSigner()
    const poolContract = new ethers.Contract(CONTRACTS.POOLTOGETHER_USDC, ABIS.PoolTogether, signer)
    const amountWei = ethers.utils.parseUnits(amount, 6)

    return await poolContract.depositTo(userAddress, amountWei)
}

/**
 * Mint NFT badge
 */
export async function mintNFTBadge(
    provider: ethers.providers.Web3Provider,
    userAddress: string,
    badgeType: BadgeType,
    depositAmount: string = '0'
): Promise<ethers.ContractTransaction> {
    const signer = provider.getSigner()
    const nftContract = new ethers.Contract(CONTRACTS.NFT_BADGES, ABIS.NFTBadges, signer)
    const amountWei = ethers.utils.parseUnits(depositAmount, 6)

    return await nftContract.mintBadge(userAddress, badgeType, amountWei)
}

/**
 * Get user's NFT badges
 */
export async function getUserNFTBadges(
    provider: ethers.providers.Web3Provider,
    userAddress: string
): Promise<BadgeType[]> {
    try {
        const nftContract = new ethers.Contract(CONTRACTS.NFT_BADGES, ABIS.NFTBadges, provider)
        const badges = await nftContract.getUserBadges(userAddress)
        return badges
    } catch (error) {
        console.error('Error getting user NFT badges:', error)
        return []
    }
}

/**
 * Check if user has specific badge
 */
export async function userHasBadge(
    provider: ethers.providers.Web3Provider,
    userAddress: string,
    badgeType: BadgeType
): Promise<boolean> {
    try {
        const nftContract = new ethers.Contract(CONTRACTS.NFT_BADGES, ABIS.NFTBadges, provider)
        return await nftContract.hasBadge(userAddress, badgeType)
    } catch (error) {
        console.error('Error checking user badge:', error)
        return false
    }
}

/**
 * Format address for display
 */
export function formatAddress(address: string): string {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
}

/**
 * Format currency amount
 */
export function formatCurrency(amount: string | number, currency: string = 'USD'): string {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(num)
}

/**
 * Calculate odds of winning
 */
export function calculateWinningOdds(
    userDeposit: number,
    totalDeposits: number
): {
    percentage: number
    ratio: number
    shareOfPool: number
} {
    const shareOfPool = userDeposit / (totalDeposits + userDeposit)
    const percentage = shareOfPool * 100
    const ratio = (totalDeposits + userDeposit) / userDeposit

    return {
        percentage,
        ratio,
        shareOfPool: shareOfPool * 100
    }
}

/**
 * Calculate expected APY
 */
export function calculateExpectedAPY(
    userDeposit: number,
    weeklyPrize: number,
    totalDeposits: number
): number {
    const shareOfPool = userDeposit / (totalDeposits + userDeposit)
    const weeklyExpectedReturn = weeklyPrize * shareOfPool
    const annualExpectedReturn = weeklyExpectedReturn * 52
    const apy = (annualExpectedReturn / userDeposit) * 100

    return apy
}

/**
 * Switch to correct network
 */
export async function switchToNetwork(
    provider: ethers.providers.Web3Provider,
    chainId: number
): Promise<void> {
    try {
        await provider.send('wallet_switchEthereumChain', [
            { chainId: ethers.utils.hexValue(chainId) }
        ])
    } catch (error: unknown) {
        // If network doesn't exist, add it
        const err = error as { code?: number }
        if (err.code === 4902) {
            const network = Object.values(NETWORKS).find(n => n.chainId === chainId)
            if (network) {
                await provider.send('wallet_addEthereumChain', [
                    {
                        chainId: ethers.utils.hexValue(chainId),
                        chainName: network.name,
                        rpcUrls: [network.rpcUrl],
                        blockExplorerUrls: [network.explorer]
                    }
                ])
            }
        }
    }
}
