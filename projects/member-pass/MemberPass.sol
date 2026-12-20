// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.39;
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";

/// One non-transferable pass per address. Revoked IDs are never reused.
contract MemberPass is ERC721 {
    address public immutable curator = msg.sender;
    mapping(address => uint256) public passOf;
    uint256 public issued;
    error CuratorOnly();
    error InvalidHolder();
    error NonTransferable();
    error WrongPass();
    constructor() ERC721("Studio Membership", "STUDIO") {}
    function grant(address holder) external {
        if (msg.sender != curator) revert CuratorOnly();
        if (holder == address(0) || passOf[holder] != 0) revert InvalidHolder();
        uint256 token = ++issued;
        passOf[holder] = token;
        _safeMint(holder, token);
    }
    function revoke(address holder, uint256 expected) external {
        if (msg.sender != curator) revert CuratorOnly();
        if (expected == 0 || passOf[holder] != expected) revert WrongPass();
        delete passOf[holder];
        _burn(expected);
    }
    function approve(address, uint256) public pure override { revert NonTransferable(); }
    function setApprovalForAll(address, bool) public pure override { revert NonTransferable(); }
    function _update(address to, uint256 token, address auth) internal override returns (address) {
        if (to != address(0) && _ownerOf(token) != address(0)) revert NonTransferable();
        return super._update(to, token, auth);
    }
}
