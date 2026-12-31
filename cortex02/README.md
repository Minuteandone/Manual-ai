# Cortex 0.2

[Run the model](https://minuteandone.github.io/Manual-ai/cortex02/Cortex.html) · [Previous version](https://minuteandone.github.io/Manual-ai/cortex/Cortex.html)

The model still uses manually set weights. A small recurrent network carries a subject-number signal through intervening nouns. Its gates combine lexical roles and semantic groups with prompt and clause context. Recall now compares two recent token codes with earlier prompt prefixes. Its contribution decays exponentially during generation to reduce loops. That tradeoff makes late exact recall weaker. There is no training, prompt-dependent reseeding or output rewriting.

Grammar and meaning are still very limited. Word associations can be wrong, and selecting the correct first verb doesn't imply a coherent sentence. The hand-authored vocabulary and tokenizer are unchanged. The question and negation probes remain difficult. The 24 original prompts informed development. They are regression checks, not an independent language benchmark.

## Reproduce with Node.js from this folder

- Run node build.js to regenerate the standalone HTML using the original UI and model.js.
- Run node benchmark.js old and node benchmark.js new for the original 24 pairs at seed 2763, heat 0.8, length 48. Append 773 to either command for the additional seed.
- Run node test.js for the inherited two-choice tests and tokenizer checks. Historical probe labels come from 0.1.
- Run node ui-test.js and node ui-test.js --bonus to exercise the batch logic in a simulated DOM and smoke-test the embedded worker.

Aligned matches count identical tokens at the same generated position over all unordered pairs of distinct prompts. The denominator is 276 pairs times 48 positions. Peak counts include punctuation. For each output, repeated four-token spans count every occurrence beyond the first. The original and new raw outputs are in baseline.txt and results.txt, with additional runs in the -773 files.

| Seed | Recall | Aligned matches 0.1 → 0.2 | Repeated spans 0.1 → 0.2 |
| --- | --- | --- | --- |
| 2763 | On | 7.88% → 7.65% | 28 → 0 |
| 2763 | Off | 20.06% → 7.30% | 0 → 0 |
| 773 | On | 8.08% → 7.29% | 54 → 0 |
| 773 | Off | 12.85% → 7.22% | 0 → 1 |
