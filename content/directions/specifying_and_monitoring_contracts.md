---
type: direction
title: "Specifying and monitoring contracts"
area: "[[research_agenda/areas/contracts_and_commitment_devices]]"
promising: false
---
Contracts between agents must first be expressed in a form that can be monitored and adjudicated. Natural-language terms are flexible but ambiguous, whereas formal contract languages are precise but brittle, suggesting a role for intermediate approaches such as machine-checkable templates with LLM-adjudicated natural-language clauses [@placeholder]. Contracts also often involve complex terms spanning multiple conditions, conditions that unfold over time, and interacting parties, so beyond the tools in Section 5.2 for verifying individual properties and actions, we require infrastructure for efficiently monitoring whether such composite terms are satisfied over time. This includes methods for aggregating multiple verification checks, detecting violations in agent behaviour, and coordinating monitoring between multiple untrusted parties without relying on centralised authorities.
