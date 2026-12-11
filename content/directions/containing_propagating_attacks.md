---
type: direction
title: "Containing propagating attacks"
area: "[[research_agenda/areas/securing_networks_of_agents]]"
promising: false
---
When agents are connected in a network they become vulnerable to attacks that exploit that network's connectivity and propagate between agents, such as self-replicating prompt injections [@placeholder]. Given the speed at which AI agents act, detecting such attacks is not enough, and we may also require automated defences such as the quarantining of suspected agents or messages [@placeholder], or the circuit breakers discussed in Section 4.3. These defences must also be robust to adversaries, who may stay beneath their thresholds or deliberately trigger them in order to deny service. Finally, agent interaction architectures and protocols could themselves be designed so as to prevent the rapid propagation of attacks, informed by models of how they spread (Section 4.1), though this will need to trade off with network efficiency.
