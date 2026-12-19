# Customer Conversations

Three conversations with people who pay for LLM APIs: two phone calls
and one WhatsApp chat. Participants are identified by initials.

## Conversation 1: R.N., Backend Developer, mid-tier company (Zensor)

**Approx. monthly LLM spend:** about $450
**Format:** phone call

R.N. is a backend developer at Zensor, a mid-tier company, and spends
about $450 a month on LLM APIs. The main problem was visibility: they
often could not tell which part of the application was using most of
the API budget, and long prompts and repeated requests were adding to
the total. Before looking for a cheaper model, they wanted to
understand where the money was going. They also asked to see each
model's cost before deciding which one to use.

**Direct quotes:**
- "Sometimes I don't even know which part of the application is using
  most of the API budget."
- "Long prompts and repeated requests are adding to the overall cost."
- "I would like to see the cost for each model before deciding which
  one to use."

**Most surprising thing they said:** They cared more about
understanding where the money was going than about simply switching
to a cheaper model.

**What it changed in TokenPilot:** It confirmed that cost visibility
matters more than a single recommendation, so I kept the per-workload
breakdown and the top-three model comparison with monthly costs at the
centre of the results page. No code change came from this call. Showing
each workload's share of total spend is the next improvement I would
make.

## Conversation 2: S.J., AI/ML Engineer, MNC (L&T)

**Approx. monthly LLM spend:** about $1,800
**Format:** phone call

S.J. is an AI/ML engineer at L&T, a large MNC, and spends about
$1,800 a month on LLM APIs. Their work involves large documents, which
push token usage up quickly. They were open to cheaper models, but
only if the output quality stayed good enough for their use case, and
they wanted to compare models on cost and accuracy together instead of
on price alone.

**Direct quotes:**
- "When we work with large documents, the token usage becomes quite
  high."
- "A cheaper model is useful, but I don't want to compromise on the
  output quality."
- "It would help if I could compare different models based on both
  cost and accuracy."

**Most surprising thing they said:** They were willing to consider
cheaper models, but only if the output quality remained good enough
for their use case.

**What it changed in TokenPilot:** It confirmed that every alternative
must show its quality tier next to its cost, so I kept the tier label
and trade-off note on each comparison card and the warning that tiers
are estimates to validate on real prompts. No code change came from
this call. Showing the saving versus the current model on each card is
the next improvement I would make.

## Conversation 3: S.E., Full Stack Developer, MNC (IBM)

**Approx. monthly LLM spend:** about $750
**Format:** WhatsApp chat (written)

S.E. is a full stack developer at IBM, an MNC, and spends about $750
a month on LLM APIs. Their concern was growth: as more users start
using their AI features, the API cost keeps increasing. They saw
caching as a likely win where the same type of request repeats, and
they wanted a simple way to estimate how much they could save before
changing models.

**Direct quotes:**
- "As more users start using our AI features, the API cost also keeps
  increasing."
- "Caching could help, especially when the same type of request
  happens repeatedly."
- "I need a simple way to estimate how much I can save before changing
  models."

**Most surprising thing they said:** They were more concerned about
API costs rising as application traffic grew than about the price of
an individual request.

**What it changed in TokenPilot:** It confirmed that caching should
stay a visible lever and that the savings estimate should come before
any model switch, so I kept caching as its own bar in the savings
chart and the annual savings headline. No code change came from this
chat. A projection of cost at higher traffic is the next improvement I
would make.