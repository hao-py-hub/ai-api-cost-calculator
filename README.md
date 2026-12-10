# AI API Cost Calculator

A small, mobile-friendly page for estimating monthly text API costs. Enter monthly requests and average input/output tokens, then compare model estimates side by side.

Use the quick scenarios or enter your own token averages. Switch between monthly and annual estimates, set an optional monthly budget, and copy a link that restores the current scenario.

Live site: https://hao-py-hub.github.io/ai-api-cost-calculator/

## Run locally

No build step is required. Open `index.html` in a browser, or run `npx serve .` and open the local URL it prints.

## Tech stack

Vanilla HTML, CSS, and JavaScript. The calculator runs entirely in the browser; no API key or backend is needed.

## Known limitations

- Estimates exclude taxes, exchange rates, cached tokens, batch discounts, tool use, image/audio tokens, and provider-specific fees.
- Prices are a snapshot and may change. Verify against the linked official pricing pages before making purchasing decisions.
- Request volumes and token averages are user estimates, not measured usage.
- The listed GPT-5.4 rate is for its standard context tier; long-context requests may have different rates.
- Shared links include only the values entered in the calculator, not private account data or API usage measurements.

## Pricing sources

Checked on 2026-12-09. Standard text input/output list prices in USD per 1 million tokens:

| Model | Input | Output | Official source |
| --- | ---: | ---: | --- |
| GPT-5.4 mini | $0.75 | $4.50 | [OpenAI pricing](https://platform.openai.com/docs/pricing) |
| GPT-5.4 | $2.50 | $15.00 | [OpenAI pricing](https://platform.openai.com/docs/pricing) |
| Claude Sonnet 4.6 | $3.00 | $15.00 | [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
