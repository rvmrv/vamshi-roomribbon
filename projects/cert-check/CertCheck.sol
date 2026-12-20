// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.39;

/// Issue a content digest once. Revocation cannot be undone.
contract CertCheck {
    enum State { Unknown, Valid, Revoked }
    address public immutable issuer = msg.sender;
    mapping(bytes32 => State) public status;
    error IssuerOnly();
    error BadCertificate();
    event Updated(bytes32 indexed digest, State state);
    function issue(bytes32 digest) external {
        if (msg.sender != issuer) revert IssuerOnly();
        if (digest == bytes32(0) || status[digest] != State.Unknown) revert BadCertificate();
        status[digest] = State.Valid;
        emit Updated(digest, State.Valid);
    }
    function revoke(bytes32 digest) external {
        if (msg.sender != issuer) revert IssuerOnly();
        if (status[digest] != State.Valid) revert BadCertificate();
        status[digest] = State.Revoked;
        emit Updated(digest, State.Revoked);
    }
}
