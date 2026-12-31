# Experiments to try

Open [Cortex](https://minuteandone.github.io/Manual-ai/cortex/Cortex.html) with seed 2763 and heat 0.8. Choose one token to isolate the first prediction.

1. Select Recall. In the default prompt, rain gets about 99.77% with recall and 3.48% without it. Change rain to another word from the vocabulary. Does the prediction follow the change?
2. Reverse the order of the two clauses. Then change both verbs to sees. The recall head compares a single predecessor, so matching both verbs can confuse it.
3. Compare "the dogs beside the moon" and "the dog beside the moon". Inspect the five highest scores. The test script compares two specific words even when neither is in the top five.
4. Generate 48 tokens from a repeated cue. Look for copying loops and compare against free writing.

The probabilities describe this particular model's sampling distribution. They do not indicate factual confidence.
