---
type: direction
title: "Revelation and verification tools for agent actions"
area: "[[research_agenda/areas/tools_for_secure_communication_and_transparency]]"
promising: false
---
In addition to static properties and affordances, an agent may wish to verify that a certain action or output was produced by another agent from a given input. Watermarking [@placeholder] establishes only that an output came from some run of a model, and proofs of inference [@placeholder] do not yet scale to frontier models. More promising are attested inference (as above) [@placeholder] and optimistic verification, in which outputs are signed by their host and a sample re-executed on challenge [@placeholder], though the latter is complicated by the nondeterminism of model inference.
