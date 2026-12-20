// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.39;

/// Non-financial milestone registry. Only the digest is stored, never the document.
contract ReleaseLog {
    enum Phase { Draft, Review, Changes, Approved }
    address public immutable contributor;
    address public immutable reviewer;
    Phase public phase;
    uint256 public revision;
    bytes32 public digest;
    error InvalidTeam();
    error WrongRole();
    error WrongPhase();
    error InvalidDigest();
    error StaleReview();
    event Recorded(uint256 indexed revision, Phase phase, address indexed actor, bytes32 digest);

    constructor(address reviewer_) {
        if (reviewer_ == address(0) || reviewer_ == msg.sender) revert InvalidTeam();
        contributor = msg.sender;
        reviewer = reviewer_;
    }

    function submit(bytes32 next) external {
        if (msg.sender != contributor) revert WrongRole();
        if (phase != Phase.Draft && phase != Phase.Changes) revert WrongPhase();
        if (next == bytes32(0) || next == digest) revert InvalidDigest();
        revision++;
        digest = next;
        phase = Phase.Review;
        emit Recorded(revision, phase, msg.sender, digest);
    }

    function review(uint256 expectedRevision, bytes32 expectedDigest, bool approve) external {
        if (msg.sender != reviewer) revert WrongRole();
        if (phase != Phase.Review) revert WrongPhase();
        if (revision != expectedRevision || digest != expectedDigest) revert StaleReview();
        phase = approve ? Phase.Approved : Phase.Changes;
        emit Recorded(revision, phase, msg.sender, digest);
    }
}
