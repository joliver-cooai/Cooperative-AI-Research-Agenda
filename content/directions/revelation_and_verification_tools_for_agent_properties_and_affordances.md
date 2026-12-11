---
type: direction
title: "Revelation and verification tools for agent properties and affordances"
area: "[[research_agenda/areas/tools_for_secure_communication_and_transparency]]"
promising: true
---
Beyond verifying that a proffered ID corresponds to a given agent, it may be helpful to verify other properties of an agent (such as its underlying model or host), its access to certain information or resources, or its capacity – or, often more usefully, its inability – to take certain actions (see Section 5.3). The most promising near-term route is attested execution, in which a trusted execution environment attests to the model, prompt, scaffold, and tools in use – or, if the agent is sandboxed, those it cannot use – [@placeholder], with zero-knowledge proofs where the information must remain private [@placeholder]. However an attested model says little about an agent's policy once context and memory are in play, so we need a notion of attestable policy; and existing credential schemes [@placeholder] bind permissions to keys rather than running agents.
