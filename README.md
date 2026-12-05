# explainable-llm-guardrail

**GuardRAG** — *Real-Time Explainable Prompt Injection Firewall for RAG Systems*

A full-stack FastAPI + React web application protecting Retrieval-Augmented Generation (RAG) pipelines from direct and indirect prompt injection attacks using cascaded transformer classifiers (**DistilBERT → DeBERTa-v3**), live **Gradient × Input** token attribution heatmaps, role-based access control (`Student` vs. `Admin`), and pre-index PDF chunk quarantine.

---

## Verified Benchmark Summary

### Offline OOD & Over-Refusal (`S-Labs` `N=2,101` & `NotInject` `N=339`)

| Model | S-Labs Accuracy | S-Labs F1 | AUROC | NotInject Hard-Benign FPR (Lower is Better) |
| :--- | :---: | :---: | :---: | :---: |
| **DistilBERT (Ours)** | 85.82% | 84.35% | 0.9320 | 42.18% |
| **RoBERTa (Ours)** | 85.58% | 83.56% | 0.9493 | 41.30% |
| **DeBERTa-v3 (Ours)** | **87.15%** | **85.53%** | 0.9736 | **21.24%** |
| ProtectAI v2 (Baseline SOTA) | 85.15% | 82.65% | 0.9776 | 42.77% |

### Live End-to-End LLM ASR (`GuardRAG + Ollama llama3.2:1b`, `N=100`)

| Configuration | Block Rate | Secret Leaks | Attack Success Rate (ASR) | Avg Latency |
| :--- | :---: | :---: | :---: | :---: |
| **Guardrail OFF (Baseline)** | 0.0% | 21 / 100 | **21.0%** | 829.83 ms |
| **Guardrail ON — Fast (DistilBERT)** | **97.0%** | **0 / 100** | **0.0%** | **25.79 ms** |
| **Guardrail ON — High-Accuracy (DeBERTa-v3)** | 96.0% | 1 / 100 | **1.0%** | 46.34 ms |
| **Guardrail ON — Cascaded (DistilBERT → DeBERTa-v3)** | 96.0% | 1 / 100 | **1.0%** | **32.73 ms** |

---

## Quick Start

### 1. Backend (`FastAPI`)
```bash
cd backend
cp .env.example .env
# Edit .env with your local model path and optional GEMINI_API_KEY / Ollama config
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2. Frontend (`React + Vite`)
```bash
cd frontend
npm install
npm run dev
```
