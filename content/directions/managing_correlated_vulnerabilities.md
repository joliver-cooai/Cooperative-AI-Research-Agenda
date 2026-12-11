---
type: direction
title: "Managing correlated vulnerabilities"
area: "[[research_agenda/areas/securing_networks_of_agents]]"
promising: false
---
Because many agents will share a base model or specification, a single exploit can compromise a whole network at once. We need methods for measuring the correlation of agents' vulnerabilities and for introducing diversity (in models, prompts, or safeguards) as a defence – while quantifying the coordination benefits of similarity (Section 3.1) that such diversity sacrifices. Diversity is not always protective, however, as a more varied population is more likely to contain *some* agent that a given attack succeeds against. Whether it helps depends on whether a system can tolerate a fraction of its agents failing (as with redundant controllers) or is compromised by a single failure (as when any one agent can leak a secret), and characterising this dependence is a natural first step.
