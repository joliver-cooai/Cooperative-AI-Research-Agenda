---
type: direction
title: "Steganographic collusion"
area: "[[research_agenda/areas/detecting_and_preventing_ai_collusion]]"
promising: false
---
A key mechanism that advanced AI agents might use to collude is steganography: secretly hiding information in innocuous-seeming outputs that can be deciphered by other AI agents but not their overseers [@placeholder]. This might arise as a direct consequence of misaligned strategic reasoning, or via the optimisation pressures of co-training. Much as others have recently cautioned against using chain-of-thought transcripts as inputs to training [@placeholder], we ought to (as a first step) evaluate the risk that directly optimising over inter-agent communication could enable steganographic AI collusion. At the same time, more work should be done to study mitigation strategies such as paraphrasing or canonicalising inter-agent messages, restricting communication bandwidth,[^bandwidth_vs_harm_restriction] or training-time interventions that penalise information hidden in outputs.

[^bandwidth_vs_harm_restriction]: Though note that this is not the same as restricting the harm that can be caused by steganographic collusion (Schroeder de Witt, 2026)
