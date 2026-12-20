// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.39;
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// Fixed sample supply for event analytics. No sale or redemption.
contract StudioToken is ERC20 {
    constructor() ERC20("Studio Units", "UNIT") { _mint(msg.sender, 10000); }
    function decimals() public pure override returns (uint8) { return 0; }
}
