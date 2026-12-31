# Cortex 0.1

Open Cortex.html in a browser. The worker runs the embedded copy of model.js offline. Run node test.js and node samples.js in this directory to reproduce results.txt. The comparison loads the existing Reed source from the parent repository.

## Architecture

This is an untrained structured decoder. The 12 layers use 12 attention heads, 768 residual coordinates and a nominal 3,072-unit GELU expansion. Sparse projections and shared coefficients implement these operations directly. These dimensions do not represent 117 million independently chosen parameters. There is no layer normalization. The lexical output matrix is separate from the input features. Position vectors are fixed polynomials. The context includes the beginning marker.

Head 0 shifts token features. Head 1 compares the current signed token code with previous shifted codes and reads the following identities. A null slot and a penalty on generated keys reduce feedback. Other heads mix topics and nearby lexical features. Head 11 retrieves grammatical number before a recent preposition. Disabling recall removes the head 1 value contribution. Repetition penalties and temperature apply during sampling.

The raw codec uses exact lowercase English entries, direct Unicode scalar entries and UTF-8 fallback. Only 379 entries carry lexical information. The generator normalizes case and spacing and displays fallback bytes as hex labels. Attention and readout include hand-written grammar and topic preferences. There is no corpus, optimizer, learned checkpoint or remote model.

## Evaluation limits

The choice tests compare two logits. They do not require the winning token to be the most probable word overall. The cues use a repeated verb with a consistent follower. This tests local association, not general question answering. Some probes informed weight changes. The last two sets were added after fixing the weights. The punctuation sample uses six prompts and six seeds, 24 tokens each. No GPT baseline was run. Output can repeat the prompt or lose coherence within a few tokens.
