---
type: direction
title: "Game-theoretic models of computationally bounded and learning agents"
area: "[[research_agenda/areas/game_theory_for_ai_agents]]"
promising: false
---
While several prior works have used computational models as a way to capture the bounded rationality of interacting agents [@placeholder], none applies straightforwardly to agents based on large neural networks.[^scalable_oversight_relevance] Similarly, as agents increasingly learn online and in the presence of one another, the question of which equilibria these populations of learners converge to – and how to steer them – becomes central. Existing results are largely confined to tabular or small differentiable games; extending them to LLM agents and connecting them to the empirical scaling results of Section 3.2 is an important open problem. Useful directions might include modelling compute (e.g. test-time reasoning) as a strategic variable, differentiating between in-context vs. low-rank vs. full-parameter policy updates, or using model and agent architectures to bound, e.g., reasoning depth.

[^scalable_oversight_relevance]: Developing such a theory would be helpful not only for cooperative AI, but also for work on scalable oversight, where the aim is to use a trusted monitor to oversee a more powerful, untrusted agent.
