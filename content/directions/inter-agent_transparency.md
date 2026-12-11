---
type: direction
title: "Inter-agent transparency"
area: "[[research_agenda/areas/game_theory_for_ai_agents]]"
promising: false
---
The fact that (virtual) AI agents are pieces of software means that their inner workings can (in principle) be made transparent to other AI agents. This could be via white-box methods such as via an agent's source code or using interpretability tools [@placeholder], or via black-box methods such as simulating an agent in chosen scenarios [@placeholder]. While prior works have shown that such affordances can lead to more cooperative outcomes in idealised settings, a richer theory is necessary to be robust to limited progress on interpretability. Such a theory would study the robustness of these results, the implications of partial transparency (e.g. only knowing an agent's model specification or constitution) and strategic uncertainty, and the challenge of transparency of LLM-based agents specifically.[^transparency_theory_vs_tools]

[^transparency_theory_vs_tools]: Here I focus on the underlying theory, while in Section 5 I focus on building tools for AI agents based on this theory.
