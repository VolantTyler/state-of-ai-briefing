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

Ran 2026-12-16T03:57:02.659Z.

Cited passages: 9.

### Anthropic

Flagged $965B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1562 input tokens, 130 output tokens.

Candidates code found:

- `c1` $65 billion → 65 billion USD · Noul 0.37 · https://cryptobriefing.com/anthropic-nears-1t-valuation-surpasses-openai-with-65b-funding-round/
  Anthropic raises $65 billion, boosting its valuation to $965 billion.
- `c2` $965 billion → 965 billion USD · Noul 0.88 · https://cryptobriefing.com/anthropic-nears-1t-valuation-surpasses-openai-with-65b-funding-round/
  Anthropic raises $65 billion, boosting its valuation to $965 billion.
- `c3` $65B → 65 billion USD · Noul 0.03 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  Anthropic — $65B Round ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | | xAI | $20B | Not disclosed | Q1 2026 | Series E c...
- `c4` $20B → 20 billion USD · Noul 0.03 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  Anthropic — $65B Round ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | | xAI | $20B | Not disclosed | Q1 2026 | Series E c...

Choice: c2 (confidence 0.82). Probabilities: c2 0.86, none 0.12, c1 0.01, c3 0.01, c4 0.00.

### OpenAI

Kept $852B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 949 input tokens, 77 output tokens.

Candidates code found:

- `c1` $20 billion → 20 billion USD · Noul 0.02 · https://techfundingnews.com/openai-struggles-to-close-20b-round-at-1-25t-valuation-after-anthropic-ipo/
  **OpenAI is struggling to close a round of up to $20 billion at a $1.25 trillion valuation**, the Financial Times reported.
- `c2` $1.25 trillion → 1250 billion USD · Noul 0.04 · https://techfundingnews.com/openai-struggles-to-close-20b-round-at-1-25t-valuation-after-anthropic-ipo/
  **OpenAI is struggling to close a round of up to $20 billion at a $1.25 trillion valuation**, the Financial Times reported.

Choice: none (confidence 0.83). Probabilities: none 0.89, c2 0.09, c1 0.02.

### xAI

Kept $230B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1036 input tokens, 77 output tokens.

Candidates code found:

- `c1` $65B → 65 billion USD · Noul 0.03 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  Anthropic — $65B Round ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | | xAI | $20B | Not disclosed | Q1 2026 | Series E c...
- `c2` $20B → 20 billion USD · Noul 0.05 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  Anthropic — $65B Round ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | | xAI | $20B | Not disclosed | Q1 2026 | Series E c...

Choice: none (confidence 0.33). Probabilities: none 0.55, c2 0.44, c1 0.01.

### Databricks

Wrote $190B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 963 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 Billion → 5 billion USD · Noul 0.12 · https://parsers.vc/startup/databricks.com/
  13\.08.2026 · Databricks Closes $5 Billion Strategic Funding at $190 Billion Valuation · Databricks, a San Francisco, CA-based Data and AI company, cl...
- `c2` $190 Billion → 190 billion USD · Noul 0.93 · https://parsers.vc/startup/databricks.com/
  13\.08.2026 · Databricks Closes $5 Billion Strategic Funding at $190 Billion Valuation · Databricks, a San Francisco, CA-based Data and AI company, cl...

Choice: c2 (confidence 0.96). Probabilities: c2 0.97, none 0.02, c1 0.01.

### Z.ai (Zhipu)

Flagged $46.6B. Choice selected c4. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1857 input tokens, 156 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.80 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.07 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $46.6 billion → 46.6 billion USD · Noul 0.85 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and MiniMax have gone public and were most recently valued at $46.6 billion and $13 billion.
- `c5` $13 billion → 13 billion USD · Noul 0.05 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and MiniMax have gone public and were most recently valued at $46.6 billion and $13 billion.

Choice: c4 (confidence 0.78). Probabilities: c4 0.82, c1 0.14, none 0.04, c2 0.00, c3 0.00, c5 0.00.

### DeepSeek

Flagged $51.5B. Choice selected c5. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1862 input tokens, 156 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.32 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $7.3B → 7.3 billion USD · Noul 0.06 · https://crossingriver.substack.com/p/who-has-the-hardest-fist-in-chinas
  The same day, **DeepSeek’s first outside round reportedly hit US$7.3B, valuing the company at US$51.5B**.
- `c5` $51.5B → 51.5 billion USD · Noul 0.87 · https://crossingriver.substack.com/p/who-has-the-hardest-fist-in-chinas
  The same day, **DeepSeek’s first outside round reportedly hit US$7.3B, valuing the company at US$51.5B**.

Choice: c5 (confidence 0.82). Probabilities: c5 0.85, c3 0.12, none 0.02, c4 0.01, c1 0.00, c2 0.00.

### Anduril

Wrote $61B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 982 input tokens, 78 output tokens.

Candidates code found:

- `c1` $61 billion → 61 billion USD · Noul 0.95 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...
- `c2` $5 billion → 5 billion USD · Noul 0.05 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...

Choice: c1 (confidence 0.97). Probabilities: c1 0.98, none 0.01, c2 0.01.

### Moonshot AI

Kept $50B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1291 input tokens, 103 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...

Choice: none (confidence 0.88). Probabilities: none 0.91, c1 0.07, c2 0.01, c3 0.01.

### MiniMax

Flagged $13B. Choice selected c5. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1852 input tokens, 156 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.15 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.80 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.02 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $46.6 billion → 46.6 billion USD · Noul 0.14 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and MiniMax have gone public and were most recently valued at $46.6 billion and $13 billion.
- `c5` $13 billion → 13 billion USD · Noul 0.78 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and MiniMax have gone public and were most recently valued at $46.6 billion and $13 billion.

Choice: c5 (confidence 0.86). Probabilities: c5 0.88, none 0.06, c2 0.03, c4 0.02, c1 0.01, c3 0.00.

