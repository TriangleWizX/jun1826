Conduct a current, time-aware research synthesis on the full spectrum of **local and on-device AI ecosystems**—from desktops to phones, NPUs, and browsers. Map the practical frontier of *personal inference*: models you can actually run at home, on consumer hardware, now.

## Goal
Produce a comprehensive “state of the scene” report mapping **modern local-AI capability** (LLMs, VLMs, ASR/TTS, multi-modal chains) with attention to energy, thermal, and privacy dynamics. Cover the **last 90 days** of development, emphasizing real performance, user experience, and open-source vitality.

---

## Research Priorities

### 1. Model Performance Frontier
- Identify current top-performing **LLMs, VLMs, ASR, and TTS** that run on:
  - **Low–mid GPUs** (4–8 GB VRAM, GTX/RTX 20xx–30xx)
  - **Apple Silicon** (M1–M4, leveraging Metal/MPS/ANE)
  - **CPU-only** rigs
  - **Android and iOS phones**
  - **Consumer NPUs** (Intel Meteor Lake, AMD Ryzen AI, Qualcomm X Elite)
- Analyze quantization and optimization breakthroughs:
  - **GGUF, GPTQ, AWQ, NF4/QLoRA**
  - **Paged/Flash Attention, KV cache compression, speculative decoding**
- Distinguish “mature & reliable” deployments (LLMs like Phi-4, Gemma, Llama 3.1 8B) from “promising experiments” (e.g., Moondream, MobileVLM).

---

### 2. Ecosystem Infrastructure
- Catalog **frameworks & frontends** driving local inference:
  - **Desktop:** Ollama, LM Studio, KoboldCPP, TextGen WebUI, Jan.ai, ExLlamaV2, vLLM local, llama.cpp
  - **Mobile & NPU:** MLC-LLM, ExecuTorch, llama.cpp Metal, Core ML/ANE pipelines, NNAPI/Vulkan, Qualcomm Hexagon
  - **Web:** WebLLM, MLC Web, XNNPack/WebNN/WebGPU backends
- Compare install friction, UI polish, model loading speed, extensibility, and plugin ecosystems.

---

### 3. Efficiency Bill of Materials
For each representative model/runtime, report:
- **Quant format**
- **KV-cache policy / offload behavior**
- **Context window & token throughput**
- **VRAM/CPU/NPU utilization**
- **Flash-attention / Rope-scaling availability**
- **LoRA/DoRA/PEFT support**
Present quick-reference tables for sweet-spot configs:
- 4–8 GB VRAM
- CPU-only
- M-series laptops
- Android / iOS (with FPS or tokens/s)

---

### 4. Thermal, Power & Privacy Rubric
Evaluate every major stack on:
- **Power draw & thermals** (e.g., sustained vs burst behavior)
- **Offline capability** (air-gap usability)
- **Telemetry / phoning home defaults**
- **License / redistribution safety**
- **Abandonware risk** (last meaningful commit / maintainer activity)
Score each on *Efficiency*, *Privacy*, and *Maintenance Stability*.

---

### 5. Web-Runtime & Browser Edge
- Investigate **WebGPU/WebNN/wasm** deployments:
  - Performance deltas vs native
  - Model size ceilings and quantization compatibility
  - Sandboxing, memory limits, and persistent-cache behavior
- Chart browser support and mobile viability.

---

### 6. Multimodal & Audio Edge
- Highlight compact, multimodal, and audio stacks that run locally:
  - **VLMs:** MiniCPM-V, Moondream, MobileVLM, LLaVA-NeXT Lite
  - **ASR/TTS:** Faster-Whisper, Distil-Whisper, Piper, Silero
- Include **quality vs size** trade-offs and **device viability notes** (e.g., “Piper runs on CPU in 1× real-time on M2 Air”).

---

### 7. Community & Cultural Pulse
- Map active knowledge hubs: **r/LocalLLaMA**, **r/Ollama**, **r/MLC.ai**, Hugging Face forums, **Discords** (Kobold, LM Studio, Jan.ai), **YouTube** dev channels.
- Identify high-signal contributors, indie teams, and collective projects.
- Pair **social sentiment** with **verifiable artifacts** (GitHub stars, release notes, benchmark repos).

---

### 8. Benchmark & Repro Protocol
For transparency and longitudinal tracking, define three canonical tasks:
1. **General Chat (instruction + reasoning)**
2. **Code / Tool-Use (small benchmark)**
3. **RAG or Local Search (short document, 4 k ctx)**  
4. *(optional)* **Audio Caption / Transcription**

For each benchmark include:
- Hardware + OS  
- Model + quant + tokenizer  
- Prompt text  
- Tokens/s or latency  
- Accuracy/quality metric  
- Commit hash + config file link

All findings timestamped (**YYYY-MM-DD**) and confidence-rated (**High / Medium / Low**).

---

## Method
Use mixed-source intelligence:
- GitHub, Hugging Face, Reddit, Discord, YouTube demos, Medium/Substack dev logs.
- Triangulate conflicting claims; compare methods, hardware, and test contexts.
- Annotate disagreements and indicate which side’s evidence carries stronger coherence.

---

## Deliverable
A long-form narrative report (≈ 2000–4000 words) structured as:
1. **Orientation:** Why local-first AI matters now  
2. **Ecosystem Map:** Models, runtimes, and layers of deployment  
3. **Performance Field Guide:** Efficiency & trade-offs by hardware class  
4. **Emergent Practices:** Fine-tuning, adapters, RAGs, multimodal convergence  
5. **Community & Future Outlook:** Culture, sustainability, and near-term trajectories  
6. **Appendix:** Benchmarks, configs, and reproduction kit  

Tone: *Analytical, insider, technically literate, and narrative-driven.*  
Voice: authoritative but conversational, written for practitioners who prize **real performance over hype**.

**Subject to Research?**: Local / Mobile / Edge AI Ecosystem  
**Any Special Notes or Considerations?**: Prioritize cross-device comparison, power efficiency, privacy, and open-source health.
