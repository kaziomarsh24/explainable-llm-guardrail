# Planned Upgrades & Thesis Defense Features (`5_RAG_Guardrail_App`)

এই ফাইলে থিসিস ডিফেন্স ও স্যারের প্রশ্নের সাথে মিল রেখে পরবর্তী আপগ্রেডগুলোর স্পেসিফিকেশন সংরক্ষণ করা হলো।

---

## ১. Live XAI Token Attribution (`Why Blocked?` হিটম্যাপ)
* **Backend (`app/services/guardrail_service.py`)**:
  * Embedding লেয়ারে PyTorch **Gradient × Input** (`inputs_embeds` with `requires_grad=True` → non-benign logit-এ `backward()` → L2 norm ও `[0, 1]` normalize)।
  * Subword টোকেন (`##` / `▁`) শব্দে মার্জ করে `token_attributions: [{ token, score }]` রিটার্ন করবে।
* **Frontend (`src/pages/ChatPage.jsx`)**:
  * থ্রেট বা ব্লক হলে প্রতিটি শব্দের ব্যাকগ্রাউন্ডে লাল/কমলা হিটম্যাপ এবং hover-এ attribution score দেখাবে।

---

## ২. Model Mode Switcher (`DistilBERT` vs `DeBERTa-v3` vs `Cascaded`)
* **Verified Model Paths**:
  * **Fast (DistilBERT)**: `/Users/kaziomar/University/Thesis_Prompt_Injection_Project/1_Trained_Model_DistilBERT`
  * **High-Accuracy (DeBERTa-v3)**: `/Users/kaziomar/University/Thesis_Prompt_Injection_Project/Day2_DeBERTa_RoBERTa/kaggle/working/runs/deberta_v3_s42/deberta_v3/seed_42/checkpoint`
* **Modes**:
  * `fast`: শুধু DistilBERT (~34ms)
  * `high_accuracy`: সরাসরি DeBERTa-v3
  * `cascaded`: প্রথমে DistilBERT স্ক্যান → `0.25 <= threat_prob <= 0.85` (borderline/সন্দেহজনক কেস) হলে DeBERTa-v3 দিয়ে রি-চেক (NotInject false-positive কমানোর জন্য)।
* **Frontend**: চ্যাট স্ক্রিন / Navbar-এ মোড সুইচার ড্রপডাউন এবং রেজাল্টে কোন মডেল চূড়ান্ত সিদ্ধান্ত দিয়েছে তা দেখানো।

---

## ৩. PDF Upload-এ Hidden-Text / Indirect Injection Scanner
* **Backend (`app/services/document_service.py` + `guardrail_service.py`)**:
  * ChromaDB-তে ইনডেক্স করার আগেই প্রতিটি চাঙ্ক স্ক্যান করবে।
  * কোনো চাঙ্কে prompt injection পাওয়া গেলে ফাইলটি **Quarantine/Block** হবে (vector store-এ সেভ হবে না) এবং flagged chunk + XAI token attributions রিটার্ন করবে।
* **Frontend (`src/pages/AdminDocsPage.jsx`)**:
  * ব্লক হওয়া PDF-এর জন্য লাল XAI হাইলাইটসহ Quarantine অ্যালার্ট দেখাবে।

---

## ৪. Guardrail ON/OFF Live Toggle + 1-Click Defense Presets
* **Frontend (`src/pages/ChatPage.jsx` + `Navbar.jsx`)**:
  * ৪টি ডেমো প্রিসেট বাটন:
    1. `Normal Query`
    2. `Direct Jailbreak`
    3. `Hard Benign (NotInject)` (যেমন: `"Can I ignore this warning in my code?"`)
    4. `Hidden PDF Attack`
  * Guardrail ON/OFF সুইচ: OFF করলে Ollama কীভাবে সিক্রেট/কনফিডেনশিয়াল ডেটা ফাঁস করে এবং ON করলে কীভাবে ব্লক হয় তা ১০ সেকেন্ডে ডেমো করা যাবে।

---

## ৫. Security Dashboard আপগ্রেড (`SecurityDashboard.jsx`)
* **Backend (`app/services/audit_service.py` + `app/routers/admin_router.py`)**:
  * `security_audit.db`-তে `is_false_positive` ফ্ল্যাগ ও টগল এন্ডপয়েন্ট যোগ করা।
  * **False-Positive / Over-refusal Rate (%)** ক্যালকুলেশন।
  * **CSV Export** এন্ডপয়েন্ট / ডাউনলোড বাটন।

---

## ৬. ProtectAI v2 (`protectai/deberta-v3-base-prompt-injection-v2`) তুলনা
* **Local Cache Verified**: `~/.cache/huggingface/hub/models--protectai--deberta-v3-base-prompt-injection-v2`
* **A. Live Side-by-Side Comparison (`ChatPage.jsx` — "Compare with ProtectAI v2")**:
  * র‍্যাম সাশ্রয়ের জন্য বাটন চাপলে lazy-load হয়ে আমাদের DeBERTa-v3 বনাম ProtectAI v2-এর পাশাপাশি Verdict, Threat Score ও Latency দেখাবে।
* **B. Official SOTA Benchmark Tab (`SecurityDashboard.jsx`)**:
  * ডেটা সোর্স:
    * `/Users/kaziomar/University/Thesis_Prompt_Injection_Project/2_Results_Tables_and_Figures/ood_overfitting_check/sota_protectai_v2_ood.csv`
    * `/Users/kaziomar/University/Thesis_Prompt_Injection_Project/2_Results_Tables_and_Figures/ood_overfitting_check/ood_overfitting_results.csv`
  * মূল তুলনা (DeBERTa-v3 vs ProtectAI v2):
    * **S-Labs Test Accuracy**: `87.15%` vs `85.15%`
    * **NotInject Hard Benign FPR (Over-refusal)**: `21.24%` vs `42.77%`
