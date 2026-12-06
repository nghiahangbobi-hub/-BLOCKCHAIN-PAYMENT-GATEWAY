// SPDX-License-Identifier: MIT
pragma solidity ^0.8.34;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @notice Test token with all 10 million MyUSD allocated to the deployer.
contract MyUSD is ERC20 {
    constructor() ERC20("MyUSD", "MyUSD") {
        _mint(msg.sender, 1_000_000_000);
    }

    function decimals() public pure override returns (uint8) {
        return 2;
    }
}
