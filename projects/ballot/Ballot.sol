// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.39;

/// Public roll-call election. No administrator can close a ballot early.
contract Ballot {
    enum Access { Ineligible, Eligible, Voted }
    mapping(address => Access) public access;
    uint256[3] public votes;
    uint256 public remaining;
    error BadRoll();
    error Ineligible();
    error AlreadyVoted();
    error Closed();
    error BadChoice();
    event Cast(address indexed voter, uint8 choice);
    constructor(address[] memory voters) {
        if (voters.length < 2 || voters.length > 100) revert BadRoll();
        remaining = voters.length;
        for (uint256 i; i < voters.length; ++i) {
            address v = voters[i];
            if (v == address(0) || access[v] != Access.Ineligible) revert BadRoll();
            access[v] = Access.Eligible;
        }
    }
    function vote(uint8 choice) external {
        if (remaining == 0) revert Closed();
        Access a = access[msg.sender];
        if (a == Access.Ineligible) revert Ineligible();
        if (a == Access.Voted) revert AlreadyVoted();
        if (choice >= 3) revert BadChoice();
        access[msg.sender] = Access.Voted;
        remaining--;
        votes[choice]++;
        emit Cast(msg.sender, choice);
    }
}
