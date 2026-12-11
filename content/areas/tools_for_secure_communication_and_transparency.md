---
type: area
title: "Tools for Secure Communication and Transparency"
research_priority: "[[research_agenda/research_priorities/tools_and_infrastructure_for_trusted_ai_interactions]]"
importance: 3
tractability: 3
neglectedness: 3
justification: "The potential to (in principle) vary the level of transparency between AI agents is an important affordance that can be useful for enabling trust as well as preventing collusion, though it is only one route to doing so. Many of the underlying primitives are already being developed for other purposes, but verifying what counterparties most care about – how an agent will actually behave, as opposed to its weights, prompt, or code – requires non-trivial innovations at both the hardware and software level."
---
Private information, combined with incentives to misrepresent it, is a fundamental cause of bargaining failure and conflict. At the same time, the computational nature of AI agents opens up forms of mutual transparency – such as revealing one's policy or permitting simulation – that can provably enable cooperation [@placeholder] (see also Section 3.1). Crucially, such tools allow agents to reveal only what they choose to, verifiably, which makes transparency compatible with the interests of self-interested developers and deployers (Section 2.2) in a way that unconditional source-code disclosure is not. Implementing these methods securely and, where appropriate, privately for foundation-model agents remains a major open challenge, though existing cryptographic and attestation primitives provide a foundation.[^affordances_theory_vs_tools] ^tools_for_secure_communication_and_transparency_summary

[^affordances_theory_vs_tools]: While Section 3.1 asks what transparency affordances do for cooperation in theory, this section focuses on building the tools and infrastructure that provide those affordances.
