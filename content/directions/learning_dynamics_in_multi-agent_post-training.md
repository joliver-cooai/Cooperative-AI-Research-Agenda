---
type: direction
title: "Learning dynamics in multi-agent post-training"
area: "[[research_agenda/areas/training_and_specifications_for_cooperation]]"
promising: false
---
Even holding fixed the environments, objectives, and specifications above, how agents are trained alongside one another shapes what they learn: independent learners tend to converge to defection in mixed-motive games [@placeholder], self-play yields agents that cooperate with copies of themselves but not with others [@placeholder], and shared parameters correlate agents' behaviour (see Section 2.1). As RL post-training expands to multi-agent environments, we need to understand which regimes (e.g. population rather than self-play, co-evolving rather than fixed counterparts, or opponent-shaping methods [@placeholder]) produce agents that are conditionally cooperative and unexploitable without inadvertently training for collusion (see Section 4.2).
