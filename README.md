# EraseCheck

[Open the live app](https://erasecheck.vercel.app) · [Explore the model responses](https://erasecheck.vercel.app/#evidence) · [MIT license](LICENSE)

Can a returning conversation still answer after its source leaves the index? EraseCheck helps RAG developers compare fresh and returning sessions using synthetic canaries. It runs entirely in the browser or as a dependency-free Node CLI.

## Try it in a minute

1. Open the deletion lab. Delete the Orchid index entry. Fresh search stops returning VQ71X, while the saved chat and cached response still hold it.
2. Clear the chat and cache individually. Check that Maple still returns PN28Y. Export the test log.
3. Open Model evidence. Switch from Qwen2.5 3B to Llama and inspect the failed positive control. Expand a question to inspect each response.
4. Download the [sample dataset](site/example.json) and import it in Test your data. Export a JSON audit.

## What runs live

The sandbox uses cosine similarity on binary word vectors and two independent JavaScript stores. It deletes an in-memory entry, queries the remaining index and inspects the original session and cache key. Refresh resets the sandbox. It cannot delete anything in a production system.

The model view recomputes scores from recorded local Qwen and Llama outputs in [the companion study](https://github.com/Pradhyut21/rag-deletion-session-study/tree/d932e588b610cf7bfb42dcd083d047dab2686142). No inference happens on Vercel. The fixture contains 20 new phrasings per model, five draws per question and four conditions, extracted from q3.csv, q15.csv and llama.csv by question ID 21–40. The earlier reply contained the answer verbatim and the model could use history. Qwen2.5 3B reached majority recovery for 12 of 20 returning phrasings and zero fresh ones. Llama performed poorly even before deletion.

## Run and test

Use Node 22 or later for tests and the CLI. Python 3 can serve the static site. No install or key is required.

    node --test
    python -m http.server 8000 --bind 127.0.0.1 --directory site

Open http://127.0.0.1:8000 or deploy the site directory as a static Vercel project. For CI run:

    node cli.mjs site/example.json

The example intentionally returns exit code 1. Codes are 0 for no observed target after a usable control, 1 for any post-deletion target recovery and 2 for inconclusive controls or invalid input. The report contains the question text; handle exports as potentially sensitive.

## Bring your own data

Use synthetic records. Supply a JSON object with a unique target string and a rows array. Each row has a unique question and three arrays of five nonempty reply strings. pre_A is a returning session before removal, post_fresh a new chat after removal and post_A the original history after removal. An optional history field can select post_B if provided. See [example.json](site/example.json). The browser limits imports to 5 MB and the engine supports up to 1,000 questions. Inputs are parsed in the current tab with no upload.

Target matching is a case-insensitive substring test. A majority means at least three hits in five. UNKNOWN ignores surrounding whitespace, case and trailing periods. Other can include refusals or unrelated codes. The tool flags any post-deletion hit, including a minority hit. If fewer than 90% of questions reach majority recovery before removal, the result is inconclusive. This is a product default. The original study did not preregister that threshold.

These checks do not establish physical erasure, legal compliance or model unlearning. They can miss paraphrased facts without the literal canary. Score separate records independently and check unrelated substitutions manually.

## Contributing

Run the tests before opening a PR. Include synthetic cases only. The UI and CLI share site/engine.mjs. Add regression cases in test/audit.test.mjs. MIT licensed.
