// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title PoolTogetherBadges
 * @dev Simple ERC721 NFT contract for PoolTogether participation badges
 * Note: This is a simplified version for demonstration purposes
 */
contract PoolTogetherBadges {
    using Counters for Counters.Counter;

    Counters.Counter private _tokenIdCounter;

    // Badge types
    enum BadgeType {
        FirstDeposit,
        HighRoller,     // > $1000 deposit
        ConsistentPlayer, // 10+ deposits
        LuckyWinner     // Won a prize
    }

    // Badge metadata
    struct Badge {
        BadgeType badgeType;
        uint256 timestamp;
        uint256 depositAmount; // For high roller badge
        address depositor;
    }

    // Mappings
    mapping(uint256 => Badge) public badges;
    mapping(address => mapping(BadgeType => bool)) public hasBadge;
    mapping(address => uint256) public depositCount;
    mapping(address => bool) public hasWon;
    mapping(uint256 => address) private _owners;
    mapping(address => uint256) private _balances;

    // Events
    event BadgeMinted(address indexed to, uint256 indexed tokenId, BadgeType badgeType);
    event DepositRecorded(address indexed depositor, uint256 amount);
    event WinRecorded(address indexed winner);
    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);

    // PoolTogether contract address (authorized to mint badges)
    address public poolTogetherContract;

    constructor(address _poolTogetherContract) {
        poolTogetherContract = _poolTogetherContract;
    }

    /**
     * @dev Mint a badge to a user
     * @param to Address to mint the badge to
     * @param badgeType Type of badge to mint
     * @param depositAmount Amount deposited (for high roller badge)
     */
    function mintBadge(address to, BadgeType badgeType, uint256 depositAmount) external {
        require(
            msg.sender == poolTogetherContract || msg.sender == address(this),
            "Only authorized contracts can mint badges"
        );

        // Check if user already has this badge type
        require(!hasBadge[to][badgeType], "User already has this badge");

        // Validate badge requirements
        if (badgeType == BadgeType.HighRoller) {
            require(depositAmount >= 1000 * 10**6, "Deposit amount too low for High Roller badge"); // 1000 USDC
        } else if (badgeType == BadgeType.ConsistentPlayer) {
            require(depositCount[to] >= 10, "Not enough deposits for Consistent Player badge");
        } else if (badgeType == BadgeType.LuckyWinner) {
            require(hasWon[to], "User has not won a prize");
        }

        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();

        // Mint the NFT (simplified)
        _owners[tokenId] = to;
        _balances[to]++;

        // Store badge data
        badges[tokenId] = Badge({
            badgeType: badgeType,
            timestamp: block.timestamp,
            depositAmount: depositAmount,
            depositor: to
        });

        // Mark user as having this badge
        hasBadge[to][badgeType] = true;

        emit Transfer(address(0), to, tokenId);
        emit BadgeMinted(to, tokenId, badgeType);
    }

    /**
     * @dev Record a deposit (called by PoolTogether contract)
     * @param depositor Address of the depositor
     * @param amount Amount deposited
     */
    function recordDeposit(address depositor, uint256 amount) external {
        require(msg.sender == poolTogetherContract, "Only PoolTogether contract can record deposits");

        depositCount[depositor]++;
        emit DepositRecorded(depositor, amount);

        // Auto-mint first deposit badge
        if (depositCount[depositor] == 1 && !hasBadge[depositor][BadgeType.FirstDeposit]) {
            mintBadge(depositor, BadgeType.FirstDeposit, amount);
        }

        // Auto-mint high roller badge
        if (amount >= 1000 * 10**6 && !hasBadge[depositor][BadgeType.HighRoller]) {
            mintBadge(depositor, BadgeType.HighRoller, amount);
        }

        // Auto-mint consistent player badge
        if (depositCount[depositor] >= 10 && !hasBadge[depositor][BadgeType.ConsistentPlayer]) {
            mintBadge(depositor, BadgeType.ConsistentPlayer, amount);
        }
    }

    /**
     * @dev Record a win (called by PoolTogether contract)
     * @param winner Address of the winner
     */
    function recordWin(address winner) external {
        require(msg.sender == poolTogetherContract, "Only PoolTogether contract can record wins");

        hasWon[winner] = true;
        emit WinRecorded(winner);

        // Auto-mint lucky winner badge
        if (!hasBadge[winner][BadgeType.LuckyWinner]) {
            mintBadge(winner, BadgeType.LuckyWinner, 0);
        }
    }

    /**
     * @dev Get badge data for a token
     * @param tokenId Token ID
     * @return Badge data
     */
    function getBadgeData(uint256 tokenId) external view returns (Badge memory) {
        require(_owners[tokenId] != address(0), "Token does not exist");
        return badges[tokenId];
    }

    /**
     * @dev Get all badge types a user has
     * @param user Address of the user
     * @return Array of badge types the user owns
     */
    function getUserBadges(address user) external view returns (BadgeType[] memory) {
        BadgeType[] memory userBadges = new BadgeType[](4);
        uint256 count = 0;

        for (uint256 i = 0; i < 4; i++) {
            if (hasBadge[user][BadgeType(i)]) {
                userBadges[count] = BadgeType(i);
                count++;
            }
        }

        // Resize array to actual count
        BadgeType[] memory result = new BadgeType[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = userBadges[i];
        }

        return result;
    }

    /**
     * @dev Get token URI for metadata
     * @param tokenId Token ID
     * @return Token URI string
     */
    function tokenURI(uint256 tokenId) public view returns (string memory) {
        require(_owners[tokenId] != address(0), "Token does not exist");

        Badge memory badge = badges[tokenId];

        // In a real implementation, this would return proper metadata JSON
        // For demo purposes, return a simple string
        string memory badgeName;
        if (badge.badgeType == BadgeType.FirstDeposit) {
            badgeName = "First Deposit Badge";
        } else if (badge.badgeType == BadgeType.HighRoller) {
            badgeName = "High Roller Badge";
        } else if (badge.badgeType == BadgeType.ConsistentPlayer) {
            badgeName = "Consistent Player Badge";
        } else {
            badgeName = "Lucky Winner Badge";
        }

        return string(abi.encodePacked("PoolTogether Badge: ", badgeName));
    }

    /**
     * @dev Get owner of a token
     * @param tokenId Token ID
     * @return Owner address
     */
    function ownerOf(uint256 tokenId) external view returns (address) {
        address owner = _owners[tokenId];
        require(owner != address(0), "Token does not exist");
        return owner;
    }

    /**
     * @dev Get balance of an address
     * @param owner Address to check
     * @return Balance
     */
    function balanceOf(address owner) external view returns (uint256) {
        require(owner != address(0), "Address zero is not a valid owner");
        return _balances[owner];
    }

    /**
     * @dev Check if token exists
     * @param tokenId Token ID
     * @return True if token exists
     */
    function _exists(uint256 tokenId) internal view returns (bool) {
        return _owners[tokenId] != address(0);
    }
}

/**
 * @title Counters
 * @dev Simple counter library
 */
library Counters {
    struct Counter {
        uint256 _value;
    }

    function current(Counter storage counter) internal view returns (uint256) {
        return counter._value;
    }

    function increment(Counter storage counter) internal {
        unchecked {
            counter._value += 1;
        }
    }
}
