export const repo='https://github.com/rvmrv/solidity-studio';
export const catalog=[
 ['release-log','ReleaseLog','Milestone approval','Submit a revision, test a blocked self-approval and sign off on the exact version.','Includes a public digest, not proof that work was delivered.'],
 ['cert-check','CertCheck','Certificate verification','Issue a certificate from a file or sample text, check its fingerprint and revoke it.','The local issuer is simulated. A matching digest alone cannot verify a real issuer.'],
 ['ballot','Ballot','Community voting','Choose a funding priority with three eligible voters and inspect a public tally.','Votes are public. The poll can stall if an eligible voter abstains.'],
 ['custody','Custody','Supply chain tracking','Trace a batch from producer to shop with a two-step handover at each stop.','Recorded handovers are claims by simulated actors. Physical custody needs separate checks.'],
 ['member-pass','MemberPass','NFT membership','Issue, check and revoke non-transferable ERC-721 passes for a members-only space.','The access indicator is illustrative. There is no protected service or transferable asset.'],
 ['flow-scope','StudioToken','Token flow analytics','Explore live ERC-20 events, move sample units and reconcile the ledger with contract balances.','Only local token events are indexed. Amounts have no cash value.']
];
