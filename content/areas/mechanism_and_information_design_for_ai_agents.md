---
type: area
title: "Mechanism and Information Design for AI Agents"
research_priority: "[[research_agenda/research_priorities/monitoring_and_controlling_networks_of_agents]]"
importance: 3
tractability: 2
neglectedness: 3
justification: "Mechanism and information design are very general methods with well-developed theoretical foundations (at least in the context of non-AI agents). However, the gulf between these foundations and implementation in the context of today's frontier AI agents appears to be widening, not least because it is unclear what it means to reward or penalise an LLM-based agent (rather than its principal). It is also harder to see how these ideas can be used to prevent the most critical, high-stakes AI cooperation failures, which tend to arise where no one has the authority to impose a mechanism."
---
While this will not always be possible (see Section 2.2), in some settings important, circumscribed settings[^feasible_planner_settings] – such as markets, critical infrastructure, or internal multi-agent pipelines – we may have, or be able to construct, a 'social planner': an actor or mechanism able to monitor and influence a network of agents. This influence might be direct, such as by preventing agents from taking certain actions, using tool and API controls or compute limits. It could also be indirect, such as by offering rewards for certain kinds of behaviour (e.g. via reputation mechanism – see Section 5.1) or judiciously revealing information to some agents but not others. This social planner might be fixed or adaptive and can be hand-crafted, learnt from data, or a combination of the two. Often we will be interested in the ability of social planners to encourage cooperation or discourage collusion, but they may serve other, more basic functions, such as by reducing volatility in the network.[^mechanism_design_scope] ^mechanism_and_information_design_for_ai_agents_summary

[^feasible_planner_settings]: An important 'meta'-research direction is to explore these settings and attempt to identify others in which mechanism and information design for AI agents could be feasible.
[^mechanism_design_scope]: This area concerns rules, incentives, and information structures imposed on a population of agents by a third party; tools that agents adopt voluntarily are covered in Section 5, and AI agents acting as mediators in Section 6.2.
