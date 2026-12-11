---
type: direction
title: "Privacy-preserving safety monitoring for agent communications"
area: "[[research_agenda/areas/tools_for_secure_communication_and_transparency]]"
promising: true
---
While there are many safety and governance reasons to monitor agent communications (e.g. to prevent them from propagating a malicious attack, or from colluding), there are clear privacy concerns with unfettered monitoring. The most promising near-term route is a monitor running in an attested execution environment that reports only the presence of a violation [@placeholder], with full content released only on a flag and with multi-party authorisation (e.g. via threshold decryption) [@placeholder]. Open questions include making the monitor trustworthy to both deployer and overseer, limiting what the reporting channel itself leaks, scaling monitoring to large-scale deployments, and detecting steganographic collusion, which evades such monitoring by construction (see Section 4.2).
