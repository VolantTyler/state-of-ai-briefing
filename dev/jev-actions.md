# What Jev did on the valuations refresh

This file is not served on the site. The nightly refresh rewrites it.
The dashboard copy does not describe these judgments.

Jev does not search and does not invent the number. Code finds dollar amounts in cited passages. Jev judges those passages. Code copies one parsed amount, or leaves the previous mark in place.

## The questions

Each company is one request. The Choice and every Noul see the same state and do not see each other's answers. State is the company name plus the candidates (`id`, the matched amount, the snippet, the source).

### Choice — which candidate is the latest completed price

> Which candidate is the latest completed price for the company in `company`? A completed price is a completed funding round's post-money valuation of that company, or the market capitalization of that company on an exchange where that company itself is listed.

The options are the candidate ids, plus `none` when no candidate is that price. Code records Choice confidence and does not use it as permission to write. A split between two real prices can lower confidence without making either price false.

### Noul — does this snippet report a completed price

One Noul per candidate. For candidate `c1` the question is:

> Does candidate c1 report a completed price for the company in `company`? Read that candidate's snippet in `candidates`.

- **Yes:** A completed funding round's post-money valuation of this company, or the market capitalization of this company on an exchange where this company itself is listed.
- **No:** The size of a round, a price still being negotiated, revenue or annualized revenue, the market cap of a parent or acquirer, an IPO offering price, or a price for a different company.

The answer is the probability of yes. Code records it and does not use it as a write gate. Choice's pick is the candidate. A pick that matches the stored mark is published. A pick that moves, or that the snippet marks as a round size or a run rate, is flagged for a second source.

A yes covers a private last-round mark and the market cap of a company that itself trades. Whether a source is trustworthy is a different question.

## What code does before Jev

A regex pulls dollar amounts out of cited passages that name the company. Amounts under $1 billion are dropped. At most 12 candidates are sent. The number later written on the panel is one of those regex matches, normalized to billions of USD.

## What code does after Jev

Code flags the chosen amount when its snippet shows a round size beside a higher valuation, when the amount is revenue or a run rate, or when it falls to half or less of the prior mark. A second source and a later Choice decide whether to publish a move, a round size, or a run rate. A drop to half or less of the prior mark is not published from that check, and the previous mark stays. A bare dollar figure with the unit cut off is used only to notice the higher valuation, and is never written.

## Latest run

Ran 2026-12-23T11:49:41.525Z.

Cited passages: 9.

### Anthropic

Flagged $965B. Choice selected c1. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1652 input tokens, 130 output tokens.

Candidates code found:

- `c1` $965 billion → 965 billion USD · Noul 0.87 · https://eqvista.com/ai-valuation-trends/
  | 4 | Anthropic | $965 billion | Post-money, Series H | May 2026 | | 5 | OpenAI | $852 billion | Post-money, growth round | Mar 2026 | | 7 | Databrick...
- `c2` $852 billion → 852 billion USD · Noul 0.18 · https://eqvista.com/ai-valuation-trends/
  | 4 | Anthropic | $965 billion | Post-money, Series H | May 2026 | | 5 | OpenAI | $852 billion | Post-money, growth round | Mar 2026 | | 7 | Databrick...
- `c3` $900B → 900 billion USD · Noul 0.54 · https://aifundingtracker.com/ai-ipo-tracker/
  ## Key Takeaways | Anthropic | AI Models | \~$900B | Pre-IPO round closing; IPO in talks | Q4 2026 target | OpenAI: The $1 Trillion Question **Valua...
- `c4` $1 Trillion → 1000 billion USD · Noul 0.06 · https://aifundingtracker.com/ai-ipo-tracker/
  ## Key Takeaways | Anthropic | AI Models | \~$900B | Pre-IPO round closing; IPO in talks | Q4 2026 target | OpenAI: The $1 Trillion Question **Valua...

Choice: c1 (confidence 0.59). Probabilities: c1 0.67, none 0.26, c3 0.07, c2 0.00, c4 0.00.

### OpenAI

Wrote $852B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1652 input tokens, 130 output tokens.

Candidates code found:

- `c1` $965 billion → 965 billion USD · Noul 0.11 · https://eqvista.com/ai-valuation-trends/
  | 4 | Anthropic | $965 billion | Post-money, Series H | May 2026 | | 5 | OpenAI | $852 billion | Post-money, growth round | Mar 2026 | | 7 | Databrick...
- `c2` $852 billion → 852 billion USD · Noul 0.93 · https://eqvista.com/ai-valuation-trends/
  | 4 | Anthropic | $965 billion | Post-money, Series H | May 2026 | | 5 | OpenAI | $852 billion | Post-money, growth round | Mar 2026 | | 7 | Databrick...
- `c3` $900B → 900 billion USD · Noul 0.07 · https://aifundingtracker.com/ai-ipo-tracker/
  ## Key Takeaways | Anthropic | AI Models | \~$900B | Pre-IPO round closing; IPO in talks | Q4 2026 target | OpenAI: The $1 Trillion Question **Valua...
- `c4` $1 Trillion → 1000 billion USD · Noul 0.08 · https://aifundingtracker.com/ai-ipo-tracker/
  ## Key Takeaways | Anthropic | AI Models | \~$900B | Pre-IPO round closing; IPO in talks | Q4 2026 target | OpenAI: The $1 Trillion Question **Valua...

Choice: c2 (confidence 0.89). Probabilities: c2 0.91, none 0.08, c4 0.01, c1 0.00, c3 0.00.

### Z.ai (Zhipu)

Flagged $93B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 982 input tokens, 78 output tokens.

Candidates code found:

- `c1` $7 Billion → 7 billion USD · Noul 0.51 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  ## Path One: The Public Markets (Zhipu AI and MiniMax) ### Zhipu AI: From $7 Billion to $93 Billion By September 2026, the stock had risen approximat...
- `c2` $93 Billion → 93 billion USD · Noul 0.82 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  ## Path One: The Public Markets (Zhipu AI and MiniMax) ### Zhipu AI: From $7 Billion to $93 Billion By September 2026, the stock had risen approximat...

Choice: c2 (confidence 0.50). Probabilities: c2 0.67, none 0.21, c1 0.12.

### Databricks

Flagged $190B. Choice selected c1. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 650 input tokens, 52 output tokens.

Candidates code found:

- `c1` $190 billion → 190 billion USD · Noul 0.26 · https://ailately.com/articles/megarounds-2026-league-table
  - Combined value of xAI and SpaceX after their Feb. - Five billion dollars: Databricks' total round, closed across July and August at a $190 billion ...

Choice: c1 (confidence 0.44). Probabilities: c1 0.72, none 0.28.

### xAI

Kept $230B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 649 input tokens, 51 output tokens.

Candidates code found:

- `c1` $190 billion → 190 billion USD · Noul 0.12 · https://ailately.com/articles/megarounds-2026-league-table
  - Combined value of xAI and SpaceX after their Feb. - Five billion dollars: Databricks' total round, closed across July and August at a $190 billion ...

Choice: none (confidence 0.36). Probabilities: none 0.68, c1 0.32.

### MiniMax

Flagged $33B. Choice selected c3. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1228 input tokens, 104 output tokens.

Candidates code found:

- `c1` $7 Billion → 7 billion USD · Noul 0.07 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  ## Path One: The Public Markets (Zhipu AI and MiniMax) ### Zhipu AI: From $7 Billion to $93 Billion By September 2026, the stock had risen approximat...
- `c2` $93 Billion → 93 billion USD · Noul 0.07 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  ## Path One: The Public Markets (Zhipu AI and MiniMax) ### Zhipu AI: From $7 Billion to $93 Billion By September 2026, the stock had risen approximat...
- `c3` $33 billion → 33 billion USD · Noul 0.71 · https://www.recodechinaai.com/p/chinese-ai-companies-just-had-their
  MiniMax doubled on its debut day and has since **climbed to over $33 billion**.

Choice: c3 (confidence 0.49). Probabilities: c3 0.62, none 0.34, c1 0.02, c2 0.02.

### DeepSeek

Flagged $52B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 929 input tokens, 78 output tokens.

Candidates code found:

- `c1` 51 billion → 51 billion USD · Noul 0.06 · https://longbridge.com/en/topics/45761163
  In June 2026, DeepSeek completed its first external financing round of approx. ¥51 billion, with a rumored post-money valuation of $52 billion (approx...
- `c2` $52 billion → 52 billion USD · Noul 0.24 · https://longbridge.com/en/topics/45761163
  In June 2026, DeepSeek completed its first external financing round of approx. ¥51 billion, with a rumored post-money valuation of $52 billion (approx...

Choice: c2 (confidence 0.28). Probabilities: c2 0.52, none 0.44, c1 0.04.

### Anduril

Wrote $61B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 962 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.12 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  **Anduril has raised a $5 billion Series H round at a $61 billion valuation**, led by returning investors Thrive Capital and Andreessen Horowitz, the ...
- `c2` $61 billion → 61 billion USD · Noul 0.91 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  **Anduril has raised a $5 billion Series H round at a $61 billion valuation**, led by returning investors Thrive Capital and Andreessen Horowitz, the ...

Choice: c2 (confidence 0.98). Probabilities: c2 0.99, none 0.01, c1 0.00.

### Moonshot AI

Flagged $35B. Choice selected c1. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 673 input tokens, 52 output tokens.

Candidates code found:

- `c1` $35B → 35 billion USD · Noul 0.53 · https://www.secondtalent.com/resources/top-hottest-chinese-ai-startups-to-look-after/
  | Company | Valuation | Primary Focus | Key Differentiator | Target Market | | Moonshot AI | $35B | Long-context, agentic AI | Kimi K2.6 agent-swarm ...

Choice: c1 (confidence 0.56). Probabilities: c1 0.78, none 0.22.

