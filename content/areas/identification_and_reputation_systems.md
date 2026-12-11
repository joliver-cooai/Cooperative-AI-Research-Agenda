---
type: area
title: "Identification and Reputation Systems"
research_priority: "[[research_agenda/research_priorities/tools_and_infrastructure_for_trusted_ai_interactions]]"
importance: 3
tractability: 3
neglectedness: 2
justification: "IDs and reputation systems are fundamental requirements for a range of cooperative AI solutions (and are therefore important), but also for many practical, mundane uses of AI agents such as payments and authorisation (and are therefore less neglected). One risk is that IDs built for those purposes will not support reputation, which also fails if identities can be cheaply discarded. Avoiding this, while conceptually straightforward, faces important institutional and governance hurdles, lowering its tractability, though testing whether agents actually respond to reputation can be done today."
---
Reputation is one of the oldest mechanisms for creating trust and sustaining cooperation between self-interested parties, and one that agent deployers have a direct incentive to participate in, making it a natural target for differential progress on cooperation. A fundamental building block for trusted interactions between AI agents (and between AI agents and humans) is the *ID*,[^proofs_of_personhood] but the fact that AI agents can be easily created, copied, and modified introduces a range of subtleties to this simple idea. While existing authentication and authorisation methods (e.g. API keys and OAuth) are sufficient for many deployments, more complex settings demand more sophisticated solutions  [@placeholder]. ^identification-and-reputation-systems-summary

[^proofs_of_personhood]: A complementary approach agent IDs are instead verifiable credentials for humans. While not 'infrastructure for AI agents' in the narrowest sense of that phrase, proofs of personhood could nonetheless increase trust in a world of many interacting AI agents and humans [@placeholder], including by enabling new forms of digital democracy [@placeholder].
