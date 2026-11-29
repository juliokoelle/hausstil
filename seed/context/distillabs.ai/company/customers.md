# Customers

_distil labs · generated from https://distillabs.ai/ on 2026-11-28 · brand v1.0_

## Ideal customer

Engineering and product teams running narrow, high-volume tasks or agentic systems in production (such as classification, routing, tool calling, conversational support, or document processing) who want to replace expensive general-purpose frontier LLMs with faster, cheaper, private specialist models without needing in-house post-training expertise. ([distillabs.ai/blog/does-base-model-accuracy-predict-fine-tuned-performance](https://distillabs.ai/blog/does-base-model-accuracy-predict-fine-tuned-performance))

## Named customers

- **Knowunity**: Berlin-based edtech startup serving tens of millions of students and hundreds of millions of monthly AI requests; used distil labs to replace LLM API calls for dynamic study-subject classification (serving >130 requests/sec in production), cutting inference costs by 68% while lifting accuracy from 81% to 93%, and later moved its revision-quiz generator to a post-trained NVIDIA Nemotron 3.5 Lightning model at roughly one-third the cost per quiz. ([distillabs.ai/blog/how-knowunity-used-distil-labs-cut-llm-bill-68-percent](https://distillabs.ai/blog/how-knowunity-used-distil-labs-cut-llm-bill-68-percent))
- **Rocketgraph**: Graph analytics company founded in 2014; partnered with distil labs to fine-tune an IBM Granite 3.3 8B model specialized in translating user questions into Rocketgraph-compliant OpenCypher queries on IBM Power hardware, achieving ~85% of Llama 405B and Claude performance in a self-contained, private deployment. ([distillabs.ai/blog/distil-labs-enables-rocketgraphs-private-ai-on-ibm-power-with-small-language-models](https://distillabs.ai/blog/distil-labs-enables-rocketgraphs-private-ai-on-ibm-power-with-small-language-models))
- **Octodet**: Used the distil labs platform to accelerate the release of its cybersecurity-specialized language model, KINDI, enabling faster iterations with greater confidence. ([distillabs.ai](https://distillabs.ai/))
- **IBM Power**: Featured homepage case study highlighting delivery of private, accurate AI ready for enterprise scale on IBM Power hardware. ([distillabs.ai](https://distillabs.ai/))

## Proof points

- Displays the AICPA SOC 2 badge for service organizations on its website. ([distillabs.ai/blog/how-we-use-gradiums-phonon-to-chat-with-you-about-your-post-trained-small-model-use-case](https://distillabs.ai/blog/how-we-use-gradiums-phonon-to-chat-with-you-about-your-post-trained-small-model-use-case))
- Knowunity's custom classification model scored 93% accuracy versus 81% for the API it replaced, while cutting inference costs by 68%. ([distillabs.ai](https://distillabs.ai/))
- Production traffic served by distil labs for Knowunity reaches above 130 requests per second. ([distillabs.ai/blog/how-knowunity-used-distil-labs-cut-llm-bill-68-percent](https://distillabs.ai/blog/how-knowunity-used-distil-labs-cut-llm-bill-68-percent))
- Knowunity's revision-quiz generator on post-trained NVIDIA Nemotron 3.5 Lightning (3B active parameters) passed all four review criteria on 65% of 114 production requests versus 39% for the incumbent frontier API, at about one-third the cost per quiz. ([distillabs.ai/blog](https://distillabs.ai/blog))
- Rocketgraph's fine-tuned IBM Granite 3.3 8B model achieved ~85% of the performance of Llama 405B and Claude on OpenCypher query generation while running privately on IBM Power hardware. ([distillabs.ai/blog/distil-labs-enables-rocketgraphs-private-ai-on-ibm-power-with-small-language-models](https://distillabs.ai/blog/distil-labs-enables-rocketgraphs-private-ai-on-ibm-power-with-small-language-models))
- Conversational customer support use case achieves under 700 ms latency and is 5x cheaper than GPT-4.1. ([distillabs.ai](https://distillabs.ai/))
- Document processing use case achieves 0.98 accuracy on invoice decisions at 12x lower cost than GPT-5.6 Luna. ([distillabs.ai](https://distillabs.ai/))
- Fine-tuned Liquid AI LFM2.5-350M reached 96-98% tool call equivalence across three benchmarks, matching or exceeding a 120B teacher model at 350M parameters. ([distillabs.ai/blog/fine-tuning-liquids-lfm25-accurate-tool-calling-at-350m-parameters](https://distillabs.ai/blog/fine-tuning-liquids-lfm25-accurate-tool-calling-at-350m-parameters))
- A 1.7B specialist model trained from agent traces via Agent Distillation beat a 744B frontier model on its target task at 437x smaller size. ([distillabs.ai/blog/distil-labs-launches-agent-distillation-with-dlthub](https://distillabs.ai/blog/distil-labs-launches-agent-distillation-with-dlthub))
- Featured endorsement from the NVIDIA GTC Berlin 2026 keynote: 'Having your own data is what makes you special. [...] We are very proud that we are working with distil labs.' ([distillabs.ai](https://distillabs.ai/))
