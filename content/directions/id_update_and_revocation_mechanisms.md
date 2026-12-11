---
type: direction
title: "ID update and revocation mechanisms"
area: "[[research_agenda/areas/identification_and_reputation_systems]]"
promising: false
---
Unlike humans, AI agents can be copied, split, merged, and arbitrarily modified, meaning that agent IDs will need to be updated, created, or revoked regularly and via standardised rules. Though this might be impractical in full generality (especially as an agent's behaviour can be substantially modified simply via in-context updates), some changes or relationships between agents matter more (such as being derived from an agent known to have failed safety checks) or are easier to record (such as being a clone), and these ought to be prioritised. A natural starting point is a provenance graph with typed, verifiable edges (e.g. clone-of, fine-tuned-from, same-principal), where the open questions are which edge types predict behavioural similarity and which can be attested cheaply.
