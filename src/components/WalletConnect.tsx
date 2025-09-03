'use client'

import { useState, useEffect } from 'react'
import { ethers } from 'ethers'

interface WalletConnectProps {
    account: string
    setAccount: (account: string) => void
    setProvider: (provider: ethers.providers.Web3Provider | null) => void
}

declare global {
    interface Window {
        ethereum?: {
            request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
        }
    }
}

export default function WalletConnect({ account, setAccount, setProvider }: WalletConnectProps) {
    const [isConnecting, setIsConnecting] = useState(false)

    // Check if wallet is already connected
    useEffect(() => {
        const checkIfWalletIsConnected = async () => {
            try {
                const { ethereum } = window
                if (!ethereum) {
                    console.log('Make sure you have MetaMask!')
                    return
                }

                const accounts = await ethereum.request({ method: 'eth_accounts' }) as string[]
                if (accounts.length !== 0) {
                    const account = accounts[0]
                    setAccount(account)

                    const provider = new ethers.providers.Web3Provider(ethereum)
                    setProvider(provider)
                    console.log('Found an authorized account:', account)
                } else {
                    console.log('No authorized account found')
                }
            } catch (error) {
                console.log(error)
            }
        }

        checkIfWalletIsConnected()
    }, [setAccount, setProvider])

    const connectWallet = async () => {
        try {
            const { ethereum } = window
            if (!ethereum) {
                alert('Get MetaMask!')
                return
            }

            setIsConnecting(true)

            const accounts = await ethereum.request({
                method: 'eth_requestAccounts',
            }) as string[]

            const provider = new ethers.providers.Web3Provider(ethereum)
            setProvider(provider)
            setAccount(accounts[0])

            console.log('Connected', accounts[0])
        } catch (error) {
            console.log(error)
        } finally {
            setIsConnecting(false)
        }
    }

    const disconnectWallet = () => {
        setAccount('')
        setProvider(null)
    }

    const formatAddress = (address: string) => {
        return `${address.slice(0, 6)}...${address.slice(-4)}`
    }

    if (account) {
        return (
            <div className="flex items-center space-x-4">
                <div className="bg-green-500/20 text-green-400 px-3 py-2 rounded-lg border border-green-500/30">
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        <span className="text-sm font-medium">{formatAddress(account)}</span>
                    </div>
                </div>
                <button
                    onClick={disconnectWallet}
                    className="bg-red-500/20 hover:bg-red-500/30 text-red-400 px-4 py-2 rounded-lg border border-red-500/30 transition-all duration-200 text-sm font-medium"
                >
                    Disconnect
                </button>
            </div>
        )
    }

    return (
        <button
            onClick={connectWallet}
            disabled={isConnecting}
            className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {isConnecting ? (
                <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Connecting...</span>
                </div>
            ) : (
                'Connect Wallet'
            )}
        </button>
    )
}
