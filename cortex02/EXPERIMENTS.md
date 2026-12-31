# Testing Cortex 0.2

[Open the demo](https://minuteandone.github.io/Manual-ai/cortex02/Cortex.html). Expand **Benchmark** and choose **Run original 24**. Keep seed 2763, heat 0.8 and 48 tokens. Use **Copy results** when finished. Save the report before starting a different batch. **Run 12 new** is scored separately.

Compare examples 3 and 5 for name order, 6 and 7 for nested agreement, 8 and 9 for competing cues, 10 for conflicting statements, and 11 for distance. The correction prompt has no explicit correction marker, so favoring the latest object is a recency preference. The model doesn't establish which claim is true.

Token alignment measures how often two prompts use the same word or punctuation at the same offset. The fixed seed intentionally reuses sampling draws. A low match rate can also come from incoherence. Check the raw text, especially after the first sentence.
