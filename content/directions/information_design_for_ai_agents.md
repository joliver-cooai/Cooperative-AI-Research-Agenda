---
type: direction
title: "Information design for AI agents"
area: "[[research_agenda/areas/mechanism_and_information_design_for_ai_agents]]"
promising: false
---
Whereas mechanism design concerns the rules governing a population of agents, information design concerns what each agent is permitted to learn [@placeholder]. This is often a concrete policy choice (such as what a platform discloses about counterparties' identities, histories, or actions) whose effects on welfare and collusion (Section 4.2) can be measured by running LLM agents under alternative disclosure policies. Because such agents are not Bayesian receivers, work is needed to characterise how they actually update on what they are told and to learn disclosure policies from their simulated responses [@placeholder]. Such policies must also account for many agents being instances of a few models: their responses to shared information will be correlated, and each can predict how others would react to a signal (though not what others were told).
