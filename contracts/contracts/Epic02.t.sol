// SPDX-License-Identifier: MIT
pragma solidity ^0.8.34;

import {Test} from "forge-std/Test.sol";
import {IAccessControl} from "@openzeppelin/contracts/access/IAccessControl.sol";
import {IERC721Enumerable} from "@openzeppelin/contracts/token/ERC721/extensions/IERC721Enumerable.sol";
import {IERC721Errors} from "@openzeppelin/contracts/interfaces/draft-IERC6093.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {MyUSD} from "./MyUSD.sol";
import {MyUSDLoyaltyNFT} from "./MyUSDLoyaltyNFT.sol";

contract LoyaltyBurnHarness is MyUSDLoyaltyNFT {
    constructor() MyUSDLoyaltyNFT("ipfs://silver", "ipfs://gold", "ipfs://diamond") {}

    function burnForTest(uint256 tokenId) external {
        _burn(tokenId);
    }
}

contract Epic02Test is Test {
    LoyaltyBurnHarness private loyalty;
    address private constant CUSTOMER = address(0xB0B);
    address private constant GATEWAY = address(0xA11CE);
    address private constant OTHER_GATEWAY = address(0xCAFE);

    function setUp() public {
        loyalty = new LoyaltyBurnHarness();
        loyalty.grantRole(loyalty.MINTER_ROLE(), GATEWAY);
    }

    function test_MyUSDFixedSupplyAndDemoTransfer() public {
        MyUSD token = new MyUSD();
        assertEq(token.name(), "MyUSD");
        assertEq(token.symbol(), "MyUSD");
        assertEq(token.decimals(), 2);
        assertEq(token.totalSupply(), 1_000_000_000);
        assertEq(token.balanceOf(address(this)), 1_000_000_000);
        assertEq(token.balanceOf(CUSTOMER), 0);

        assertTrue(token.transfer(CUSTOMER, 1_000_000));
        vm.prank(CUSTOMER);
        assertTrue(token.approve(GATEWAY, 12_000));
        vm.prank(GATEWAY);
        assertTrue(token.transferFrom(CUSTOMER, GATEWAY, 10_001));
        assertEq(token.balanceOf(CUSTOMER), 989_999);
        assertEq(token.balanceOf(GATEWAY), 10_001);
        assertEq(token.allowance(CUSTOMER, GATEWAY), 1_999);
        assertEq(token.totalSupply(), 1_000_000_000);
    }

    function test_OnlyApprovedGatewayCanMintAndAdminHasNoMintRoleByDefault() public {
        bytes32 minterRole = loyalty.MINTER_ROLE();
        assertFalse(loyalty.hasRole(minterRole, address(this)));
        vm.expectRevert(
            abi.encodeWithSelector(IAccessControl.AccessControlUnauthorizedAccount.selector, CUSTOMER, minterRole)
        );
        vm.prank(CUSTOMER);
        loyalty.mintReward(CUSTOMER, 1, 10_001);
        assertEq(loyalty.totalSupply(), 0);
    }

    function test_RewardThresholdAndDeduplicationAreScopedToGateway() public {
        vm.expectRevert(abi.encodeWithSelector(MyUSDLoyaltyNFT.RewardThresholdNotMet.selector, 9_999));
        _mint(1, 9_999);
        vm.expectRevert(abi.encodeWithSelector(MyUSDLoyaltyNFT.RewardThresholdNotMet.selector, 10_000));
        _mint(1, 10_000);
        assertEq(loyalty.rewardTokenId(GATEWAY, 1), 0);

        assertEq(_mint(1, 10_001), 1);
        vm.expectRevert(abi.encodeWithSelector(MyUSDLoyaltyNFT.RewardAlreadyMinted.selector, GATEWAY, 1));
        _mint(1, 10_001);

        loyalty.grantRole(loyalty.MINTER_ROLE(), OTHER_GATEWAY);
        vm.prank(OTHER_GATEWAY);
        uint256 tokenId = loyalty.mintReward(CUSTOMER, 1, 10_001);
        assertEq(tokenId, 2);
        assertEq(loyalty.rewardTokenId(GATEWAY, 1), 1);
        assertEq(loyalty.rewardTokenId(OTHER_GATEWAY, 1), 2);
        assertEq(loyalty.totalSupply(), 2);
        assertEq(loyalty.tokenOfOwnerByIndex(CUSTOMER, 1), 2);
        assertTrue(loyalty.supportsInterface(type(IERC721Enumerable).interfaceId));
    }

    function test_VipBoundariesAndExistingTokenMetadataUpdateWithBalance() public {
        uint16[6] memory expectedBps = [uint16(0), 1_000, 1_000, 1_500, 1_500, 2_000];
        assertEq(loyalty.discountBps(CUSTOMER), expectedBps[0]);
        for (uint256 count = 1; count < expectedBps.length; ++count) {
            _mint(count, 10_001);
            assertEq(loyalty.discountBps(CUSTOMER), expectedBps[count]);
            if (count == 1) _assertMetadata("Silver", "ipfs://silver");
            if (count == 3) _assertMetadata("Gold", "ipfs://gold");
            if (count == 5) _assertMetadata("Diamond", "ipfs://diamond");
        }
        assertEq(loyalty.ownerOf(1), CUSTOMER);
    }

    function test_TransferAndBurnAreForbidden() public {
        _mint(1, 10_001);
        bytes memory soulbound = abi.encodeWithSelector(MyUSDLoyaltyNFT.SoulboundToken.selector, 1);
        vm.expectRevert(soulbound);
        vm.prank(CUSTOMER);
        loyalty.transferFrom(CUSTOMER, OTHER_GATEWAY, 1);
        vm.expectRevert(soulbound);
        vm.prank(CUSTOMER);
        loyalty.safeTransferFrom(CUSTOMER, OTHER_GATEWAY, 1);
        vm.expectRevert(soulbound);
        loyalty.burnForTest(1);
        assertEq(loyalty.ownerOf(1), CUSTOMER);
        assertEq(loyalty.totalSupply(), 1);
    }

    function test_RejectedSafeMintDoesNotConsumeInvoiceOrTokenId() public {
        vm.expectRevert(abi.encodeWithSelector(IERC721Errors.ERC721InvalidReceiver.selector, address(this)));
        vm.prank(GATEWAY);
        loyalty.mintReward(address(this), 1, 10_001);
        assertEq(loyalty.rewardTokenId(GATEWAY, 1), 0);
        assertEq(_mint(1, 10_001), 1);
    }

    function _mint(uint256 invoiceId, uint256 amount) private returns (uint256) {
        vm.prank(GATEWAY);
        return loyalty.mintReward(CUSTOMER, invoiceId, amount);
    }

    function _assertMetadata(string memory tier, string memory image) private view {
        bytes memory json = abi.encodePacked(
            '{"name":"MyUSD Loyalty NFT #1","image":"', image,
            '","attributes":[{"trait_type":"VIP Tier","value":"', tier, '"}]}'
        );
        assertEq(loyalty.tokenURI(1), string.concat("data:application/json;base64,", Base64.encode(json)));
    }
}
