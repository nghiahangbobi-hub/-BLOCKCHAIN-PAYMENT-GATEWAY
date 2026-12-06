// SPDX-License-Identifier: MIT
pragma solidity ^0.8.34;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721Enumerable} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/// @notice Shared Soulbound reward collection for authorized PaymentGateways.
contract MyUSDLoyaltyNFT is ERC721Enumerable, AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    uint256 public constant REWARD_THRESHOLD_RAW = 10_000;

    uint16 private constant SILVER_BPS = 1_000;
    uint16 private constant GOLD_BPS = 1_500;
    uint16 private constant DIAMOND_BPS = 2_000;

    string private silverImage;
    string private goldImage;
    string private diamondImage;
    uint256 private nextTokenId = 1;

    mapping(address gateway => mapping(uint256 invoiceId => uint256 tokenId)) public rewardTokenId;

    error InvalidImageURI();
    error RewardThresholdNotMet(uint256 actualPaidRaw);
    error RewardAlreadyMinted(address gateway, uint256 invoiceId);
    error SoulboundToken(uint256 tokenId);

    constructor(string memory silverImageURI, string memory goldImageURI, string memory diamondImageURI)
        ERC721("MyUSD Loyalty NFT", "MLNFT")
    {
        silverImage = _validateImageURI(silverImageURI);
        goldImage = _validateImageURI(goldImageURI);
        diamondImage = _validateImageURI(diamondImageURI);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    /// @dev The Gateway supplies the actual amount and calls in the same transaction as settlement.
    function mintReward(address customer, uint256 invoiceId, uint256 actualPaidRaw)
        external
        onlyRole(MINTER_ROLE)
        returns (uint256 tokenId)
    {
        if (actualPaidRaw <= REWARD_THRESHOLD_RAW) revert RewardThresholdNotMet(actualPaidRaw);
        if (rewardTokenId[msg.sender][invoiceId] != 0) revert RewardAlreadyMinted(msg.sender, invoiceId);

        tokenId = nextTokenId++;
        rewardTokenId[msg.sender][invoiceId] = tokenId;
        _safeMint(customer, tokenId);
    }

    /// @notice Gateways read the Customer's discount before minting the current invoice's reward.
    function discountBps(address customer) public view returns (uint16) {
        uint256 owned = balanceOf(customer);
        if (owned >= 5) return DIAMOND_BPS;
        if (owned >= 3) return GOLD_BPS;
        if (owned >= 1) return SILVER_BPS;
        return 0;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        uint16 bps = discountBps(_requireOwned(tokenId));
        string memory tier = "Silver";
        string memory image = silverImage;
        if (bps == DIAMOND_BPS) {
            tier = "Diamond";
            image = diamondImage;
        } else if (bps == GOLD_BPS) {
            tier = "Gold";
            image = goldImage;
        }

        string memory metadata = string.concat(
            '{"name":"MyUSD Loyalty NFT #', Strings.toString(tokenId),
            '","image":"', image,
            '","attributes":[{"trait_type":"VIP Tier","value":"', tier, '"}]}'
        );
        return string.concat("data:application/json;base64,", Base64.encode(bytes(metadata)));
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721Enumerable, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        if (_ownerOf(tokenId) != address(0)) revert SoulboundToken(tokenId);
        return super._update(to, tokenId, auth);
    }

    function _validateImageURI(string memory uri) private pure returns (string memory) {
        bytes memory uriBytes = bytes(uri);
        if (uriBytes.length <= 7 || bytes7(uriBytes) != bytes7("ipfs://")) revert InvalidImageURI();
        return Strings.escapeJSON(uri);
    }
}
