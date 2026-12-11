---
type: direction
title: "Red-teaming networks of agents"
area: "[[research_agenda/areas/securing_networks_of_agents]]"
promising: false
---
The attacks above are unlikely to be exhaustive, and so we need principled and efficient ways of discovering security vulnerabilities that emerge in multi-agent settings. A natural starting point is to build on automated red-teaming [@placeholder], where attacker agents search for exploits against a simulated network of defenders, with defences then being tested against whatever is found. The main challenges are the size of the search space (which spans network topologies, protocols, and combinations of agents, as well as inputs) and whether exploits found in simulation transfer to real deployments. As with other offensive security research, this work ought to be accompanied by responsible disclosure norms.
