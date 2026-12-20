# Solidity Studio

[Open the interactive collection](https://ravivamshi90.vercel.app/lab) · M.R. Vamshi

Six independent, AI-assisted portfolio projects. Each page creates a fresh EthereumJS VM in the browser and deploys compiled Solidity bytecode into it. The controls select simulated senders. No wallet, RPC service, private keys, or real assets are involved.

| Live project | Try this | Source |
|---|---|---|
| [Milestone approval](https://ravivamshi90.vercel.app/lab/release-log) | Submit, attempt self-approval, request changes, approve a revised digest. | [ReleaseLog](projects/release-log/ReleaseLog.sol) |
| [Certificate verification](https://ravivamshi90.vercel.app/lab/cert-check) | Issue a sample, change one letter, verify, restore and revoke. | [CertCheck](projects/cert-check/CertCheck.sol) |
| [Community voting](https://ravivamshi90.vercel.app/lab/ballot) | Try a repeat vote, then finish the poll with two other voters. | [Ballot](projects/ballot/Ballot.sol) |
| [Supply chain tracking](https://ravivamshi90.vercel.app/lab/custody) | Cancel a handover, reoffer and accept as carrier, then deliver to the shop. | [Custody](projects/custody/Custody.sol) |
| [NFT membership](https://ravivamshi90.vercel.app/lab/member-pass) | Issue a non-transferable ERC-721, attempt a transfer, revoke and reissue. | [MemberPass](projects/member-pass/MemberPass.sol) |
| [Token flow analytics](https://ravivamshi90.vercel.app/lab/flow-scope) | Transfer units and compare each event-derived balance to contract state. | [StudioToken](projects/flow-scope/StudioToken.sol) |

## Local use

Use Node.js 24, npm and a static web server. From the repository root run

    npm ci
    npm run build
    npm test
    python -m http.server 8080 --bind 127.0.0.1 --directory dist

Visit http://127.0.0.1:8080/lab/ and reset any session by reloading. Rebuild after editing contracts. The build produces the ABI and bytecode, then bundles the shared client with esbuild.

## Architecture and boundaries

- Solidity 0.8.39 targets Cancun. OpenZeppelin Contracts supplies ERC-20 and ERC-721. Ethers v6 handles the ABI, event decoding and file fingerprints. The local VM executes calls with synthetic addresses, without transaction signing or a consensus layer.
- [Engine](web/engine.mjs) deploys contracts, decodes reverts and records events. [Interface](web/ui.mjs) binds the controls and computes analytics. Gas figures show VM execution gas for the call, not network fees. Activity shows the last 25 events. Analytics uses the full session.
- [Tests](tests/studio.test.mjs) exercise successful transitions, role restrictions, invalid inputs, stale actions, replay prevention and event accounting.
- Browser state is temporary and controlled by the visitor. Anyone can switch roles. The demos do not authenticate identities, certify real documents, verify physical deliveries or enforce access to real services. Votes are public to the session. Use sample files only.
- The hosted collection uses same-origin scripts, subresource integrity, blocked outbound connections and framing restrictions. Hosting headers are configured separately on the portfolio. No independent security audit has been performed. These are educational examples and should not secure funds or production records.
