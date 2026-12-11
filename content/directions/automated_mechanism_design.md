---
type: direction
title: "Automated mechanism design"
area: "[[research_agenda/areas/mechanism_and_information_design_for_ai_agents]]"
promising: false
---
Mechanism design studies how to construct rules and incentives that elicit desired behaviours from strategic agents [@placeholder]; automated approaches can learn such mechanisms from data or simulation [@placeholder]. ML-driven approaches typically train a [@placeholder] against a population of RL agents in a narrow domain such as auctions [@placeholder], and could be extended in three ways. First, improving their robustness and guarantees, for instance against learning-aware agents or populations that change outside the planner's control. Second, reducing the cost of simulation-based evaluation via learned surrogates of agent behaviour, and testing whether mechanisms found using cheap proxies transfer to foundation model agents. Third, mechanisms specified as programs or natural language, proposed by LLMs and checked by solvers or formal verifiers, which would be more interpretable – and hence more readily adopted – than learnt mechanisms.
