---
type: area
title: "Securing Networks of Agents"
research_priority: "[[research_agenda/research_priorities/monitoring_and_controlling_networks_of_agents]]"
importance: 4
tractability: 3
neglectedness: 2
justification: "Security is a critical aspect underlying many threat models in cooperative AI, and the possibility of agents being compromised by others (or by humans) can not only undermine cooperation but also enable malicious use or the spread of collusion. These security concerns are not especially novel, however, and are a major topic of research among multiple different communities. The most distinctive contributions from cooperative AI are therefore likely to be where defence is itself a cooperation problem, such as information sharing or sustaining collective decisions despite adversarial minorities."
---
Networks of AI agents give rise to new security attack surfaces precisely because of the agents' interconnectedness [@placeholder].[^channel_vs_network_security] Indeed, the very affordances that enable cooperation – communication, delegation, trust, and shared models – create these attack surfaces, and agents trained to be cooperative and trusting are likely to be more exploitable. Several kinds of attack have already been identified and demonstrated (whether by a single adversary or by a coordinated group of agents), but at the moment we lack robust defences to these attacks. Such attacks are driven by adversaries that adapt to whatever defences are in place, and the defences available depend on whether one operates the network or merely participates in it. (Attacks *by* networks of agents on other targets are instead treated as dangerous collective capabilities in Section 4.1.) ^securing-networks-of-agents-summary

[^channel_vs_network_security]: Security of individual communication channels and protocols is discussed in Section 5.2; here the focus is on vulnerabilities that arise at the level of the network.
