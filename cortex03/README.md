# Cortex 0.3

[Open 0.3](https://minuteandone.github.io/Manual-ai/cortex03/Cortex.html) · [Open 0.2](https://minuteandone.github.io/Manual-ai/cortex02/Cortex.html)

This is an untrained, hand-weighted decoder. The recurrent pathway now tracks subject properties, verb preferences for objects, contrasting actions, and features of the last subject for pronouns. A slowly decaying event representation carries semantic preferences between clauses. Recall uses up to three preceding token codes. The vocabulary has 583 lexical entries with hand-assigned features. Most of the 40,000 IDs are still character and byte representations. No trained model is loaded.

These are graded numeric preferences designed by hand. They can enforce strong associations without establishing general understanding. The pronoun memory can grab the wrong antecedent. Negation can favor repeating a previous action even in the wrong context. Generated prose still wanders, and inanimate subjects overuse a few verbs. An unseen word can take several byte tokens. The same seed uses the same sampling draws but a larger vocabulary changes the mapping of those draws to words.

## Benchmarks

The menu keeps the 24 original prompts and 12 from 0.2 in their original order. Run the new 24 separately or run all 60. The default uses seed 2763, heat 0.8, and 48 generated tokens per prompt for each recall setting. Each input starts with new model state. Copy results before switching batches.

- Aligned matches count token equality at the same offset over all distinct prompt pairs.
- Repeated spans count occurrences of four-token sequences after their first occurrence within an individual output.
- Shared pairs count distinct pairs with any contiguous match of at least four tokens, anywhere in both outputs. Longest match includes punctuation and reports one pair if several tie. ON and OFF are scored independently.
- The raw result files report each suite separately. See comparison.txt for all 60 prompts together. The auxiliary role checks compare two candidate scores only. These prompts informed development. No GPT model was tested.

## Reproduce with Node.js

Run these commands from this directory, keeping the sibling folders from the repository. Outputs are deterministic on the Node version used for the release.

```sh
node build.js
node benchmark.js old > baseline.txt
node benchmark.js new > results.txt
node benchmark.js old 773 > baseline-773.txt
node benchmark.js new 773 > results-773.txt
node verify.js > comparison.txt
node roles-test.js > roles.txt
node test.js > checks.txt
node ui-test.js full
```

The build embeds model.js, metrics.js and prompts.json in a standalone HTML file. The UI test runs the batch handlers in a simulated DOM and separately executes the embedded worker. The inherited test names refer to the original Cortex experiments.
