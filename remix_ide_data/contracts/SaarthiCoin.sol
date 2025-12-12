// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title SaarthiCoin
 * @dev ERC20 token used as green credit. Only the ProjectRegistry
 *      contract (registry) is allowed to mint new tokens.
 */
contract SaarthiCoin is ERC20 {
    address public owner;      // platform/regulator
    address public registry;   // ProjectRegistry contract

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor() ERC20("Saarthi Coin", "SARTHI") {
        owner = msg.sender; // deployer becomes owner
    }

    /// @notice Set registry contract that can mint tokens
    function setRegistry(address _registry) external onlyOwner {
        registry = _registry;
    }

    /// @notice Mint tokens to a farmer. Only registry can call.
    function mintToFarmer(address farmer, uint256 amount) external {
        require(msg.sender == registry, "Only registry can mint");
        _mint(farmer, amount);
    }
}
