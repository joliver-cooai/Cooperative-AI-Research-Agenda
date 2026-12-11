---
type: direction
title: "Detecting and attributing distributed attacks"
area: "[[research_agenda/areas/securing_networks_of_agents]]"
promising: false
---
Diffuse attacks [@placeholder] function via subtle malicious inputs that, by themselves, would be insufficient to cause a problem and thus escape safeguards that inspect only a single agent. When aggregated across a network of agents, however, these attacks can combine to create a catastrophic failure in the overall network. Important next steps would be to build and test system-wide monitoring and early warning systems (especially those that aggregate weak, distributed signals, such as anomalous communication patterns or agent behaviours, rather than relying on full observability), including for identifying the sources of such attacks. Because these signals will often be held by different deployers, this may also require privacy-preserving monitoring (Section 5.2) and incentives for deployers to share what they observe.
