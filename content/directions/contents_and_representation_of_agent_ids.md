---
type: direction
title: "Contents and representation of agent IDs"
area: "[[research_agenda/areas/identification_and_reputation_systems]]"
promising: false
---
Because AI agents can be created, copied, and discarded at almost no cost, an ID that refers only to a particular instance is of limited use: an agent wishing to escape a poor reputation (see below) can simply be re-instantiated. IDs should therefore bind agents to entities that are costly to fake or abandon – a developer, a principal, a posted stake, or hardware-attested properties of the model – though which anchors are most useful (and least easily gamed) remains an open question. Beyond this, we need to determine which further attributes an ID ought to carry, namely those that are verifiable, predictive of cooperative behaviour, and that deployers are willing to disclose.[^id_interoperability]

[^id_interoperability]: In order to prevent ID fragmentation, so that trust and reputation established in one ecosystem carry over to others, we will also need interoperable standards about what information agent IDs contain and how that information is recorded and accessed [@placeholder]. These should draw inspiration from existing forms of model documentation [@placeholder] and increasingly adopted agent protocols such as A2A (whose 'Agent Cards' already act as rudimentary IDs) [@placeholder] and MCP [@placeholder].
