# Products

_distil labs · generated from https://distillabs.ai/ on 2026-11-28 · brand v1.0_

## distil labs Platform

An automated post-training platform that takes production traces or a short task description and a handful of examples, generates synthetic training data, fine-tunes a task-specific small language model, and deploys it to an OpenAI-compatible endpoint. ([distillabs.ai/blog/does-base-model-accuracy-predict-fine-tuned-performance](https://distillabs.ai/blog/does-base-model-accuracy-predict-fine-tuned-performance))

- Automatic synthetic training data generation from production traces
- Automated task-specific small language model fine-tuning
- Deployment to an OpenAI-compatible endpoint
- Setup in under 30 minutes with models typically ready within one to three days

## Knowledge Distillation & Self-Hosted Packaging Pipeline

Turns a few-shot learning prompt into a production-ready compact model by using a teacher LLM to generate in-domain synthetic examples, filtering and balancing the dataset, fine-tuning a student SLM, evaluating on a held-out dataset, and packaging it for customer runtimes. ([distillabs.ai/blog/distil-labs-benchmarking-the-platform](https://distillabs.ai/blog/distil-labs-benchmarking-the-platform))

- Few-shot learning prompt to production-ready small model workflow
- Teacher LLM synthetic example generation with rigorous filtering and balancing
- Evaluation on a held-out dataset
- Packaging for vLLM, Ollama, on-prem racks, and edge devices

## Agent Distillation (with dltHub)

An end-to-end trace-to-model package built with dltHub that ingests and standardizes raw agent traces and converts them into a smaller specialist model trained and hosted by distil labs to replace expensive general-purpose agents. ([distillabs.ai/blog/distil-labs-launches-agent-distillation-with-dlthub](https://distillabs.ai/blog/distil-labs-launches-agent-distillation-with-dlthub))

- Ingests and standardizes raw agent traces via dltHub verified sources
- Pairs with dltHub's Agent Cost & Usage package to measure cost per model, per person, and per customer
- Produces a hosted drop-in specialist endpoint with no scripts to write, pipelines to maintain, or inference to operate

## Autoresearch Agent Skill & CLI

An installable agent skill that hands the training and evaluation loop to coding agents so they can autonomously iterate on small language models from production traces or labeled examples without a human in the loop. ([distillabs.ai/blog/autoresearch-with-distil-labs](https://distillabs.ai/blog/autoresearch-with-distil-labs))

- Installed via `distil skill install`
- Allows coding agents to run iterative training loops within a set budget of training runs
- Works from production traces or a handful of labeled examples

## Synthetic Dataset Mutators (`synthgen`)

Configuration controls in `config.yaml` that specify which scenarios synthetic training data covers and in what proportions. ([distillabs.ai/blog/mutators-set-the-mix-of-your-synthetic-dataset](https://distillabs.ai/blog/mutators-set-the-mix-of-your-synthetic-dataset))

- Configurable topic values and target distributions
- Fixed and adaptive (`method: adaptive`) mutator modes with configurable update frequency
- Built-in controls including `match_seed`, `complexity`, `length`, and `specificity`
