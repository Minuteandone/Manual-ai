# Manual-ai

[Open the lab](https://minuteandone.github.io/Manual-ai/) · [Download all sources](https://github.com/Minuteandone/Manual-ai/archive/refs/heads/main.zip)

Six neural models with hand-set weights and a symbolic prototype. No training runs, external APIs or dependencies. Open any HTML file directly to run offline.

| Demo | Experiment | Test from inside its directory |
| --- | --- | --- |
| [Cortex 0.3](cortex03/Cortex.html) | Semantic roles and cross-prompt passage detection | `node benchmark.js new` |
| [Cortex 0.2](cortex02/Cortex.html) | Recurrent features, two-token recall and paired benchmarks | `node benchmark.js` |
| [Cortex 0.1](cortex/Cortex.html) | Structured decoder with associative recall | `node test.js` and `node samples.js` |
| [Reed](reed/Reed.html) | Two causal attention blocks for continuous text. Try bypassing both. | `node test.js` |
| [Quill](quill/Quill.html) | Topic-conditioned sentence generation with strong grammar constraints | `node test.js` |
| [Mirror](mirror/Mirror.html) | Reverse up to 32 Unicode code points with positional attention | `node tests.js` and `node probes.js` |
| [Pip](pip/Pip.html) | Symbolic reasoning and proof chains | `node test.js` |

Use modern Node.js for tests. Each folder contains readable JavaScript and recorded results. The HTML files embed the model code for offline use. Keep the embedded copy in sync when editing. Reed includes a snapshot of Quill for comparison.

Reed and Quill use small fixed vocabularies and explicitly designed grammatical features. Their output can be nonsensical. The comparison counts approximate word-category patterns, including ungrammatical ones.
