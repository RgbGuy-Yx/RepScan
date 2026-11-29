# RepScan — Technical Architecture & System Design Interview Guide

> **What is RepScan?**  
> RepScan is an AI-powered customer reputation intelligence platform for physical businesses (clinics, hospitals, restaurants, multi-location retail). It automatically ingests reviews from Google Maps and Instagram, translates mixed-language slang (like Hinglish), detects complaint surges before ratings drop, benchmarks nearby competitors, and provides an executive RAG assistant grounded in verifiable customer citations.

---

## Quick Navigation

1. [What Problem Am I Solving?](#1-what-problem-am-i-solving)
2. [What Was the Outcome?](#2-what-was-the-outcome)
3. [What Tech Stack Did I Choose & Why?](#3-what-tech-stack-did-i-choose--why)
4. [What Tech Approaches Did We Consider?](#4-what-tech-approaches-did-we-consider)
5. [How Do Different Components Communicate?](#5-how-do-different-components-communicate)
6. [What Happens from User Action to Response?](#6-what-happens-from-user-action-to-response)
7. [What Happens When Something Breaks?](#7-what-happens-when-something-breaks)
8. [Complete Architecture & System Workflow](#8-complete-architecture--system-workflow)
9. [RAG Agent Complete Workflow (LangGraph)](#9-rag-agent-complete-workflow-langgraph)
10. [How Will You Scale It?](#10-how-will-you-scale-it)

---

## 1. What Problem Am I Solving?

### 🎯 30-Second Interview Pitch
> *"RepScan solves the regional language and lagging-indicator problem in customer feedback. Local businesses get thousands of reviews on Google Maps and Instagram, but existing tools only show vague sentiment percentages, fail to understand mixed regional dialects like Hinglish, and only alert operators after public ratings have already crashed."*

### 💡 The 4 Core Problems
1. **The Regional Language & Code-Mixing Gap**:
   - Customers rarely write in textbook English. They write in **Hinglish**, **Telugish**, or colloquial slang (e.g., *"Doctor consultation chaala baavundi, but billing counter pe 35 min lag gaye"*).
   - Standard English NLP sentiment models either misclassify or completely fail on this text.
2. **Vague Scores vs. Operational Causes**:
   - Showing a clinic director that their sentiment is "78% positive" is useless.
   - An operator needs to know: *Which exact department has an issue?* Is it pharmacy billing, parking, or appointment wait times?
3. **Lagging Star Ratings vs. Complaint Velocity**:
   - Waiting for a public Google Maps rating to drop from 4.8 to 4.2 stars takes weeks. By then, dozens of patients have already left.
   - Businesses need a **leading indicator**: an early-warning telemetry system that catches complaint spikes in real time.
4. **AI Hallucinations & The Evidence Deficit**:
   - Generic AI tools produce summaries like *"Customers complain about wait times"*, but operators cannot take action without knowing who said it, when, and whether the quote is real.

### ⚙️ How RepScan Solves It
- Ingests reviews continuously from Google Maps & Instagram.
- Uses **Sarvam AI** to translate 10+ Indic languages and code-mixed slang into clean English while preserving 100% of the emotion.
- Categorizes feedback into operational departments and computes weekly complaint velocity.
- Uses a **LangGraph RAG Assistant** that produces executive briefings tied directly to real review citations.

---

## 2. What Was the Outcome?

### 🎯 30-Second Interview Pitch
> *"We delivered a production-ready intelligence platform that translates 10+ regional Indian dialects, isolates operational bottlenecks, catches complaint surges before public ratings drop, and provides an executive RAG assistant that never hallucinates."*

### 📊 Key Measurable Outcomes
- **10+ Regional Dialects Supported**: Hindi, Telugu, Tamil, Kannada, Bengali, Marathi, Gujarati, Punjabi, Malayalam, and Odia.
- **Automated Root-Cause Isolation**: Reviews are automatically grouped into operational departments (Wait Times, Billing, Staff Courtesy, Cleanliness).
- **Complaint Velocity Early Warning**: Alerts operators when complaints in any department spike by $+20\%$ week-over-week.
- **Zero-Hallucination AI Assistant**: Built a LangGraph agent with deterministic guardrails that verify real review IDs and calculate confidence levels (`High`, `Medium`, `Low`).
- **Competitor Radar**: Automated 3km–10km geographic radius tracking comparing star ratings and sentiment against neighboring venues.
- **Executive PDF Reports**: Generates automated weekly intelligence briefings and downloadable branded PDFs.

---

## 3. What Tech Stack Did I Choose & Why?

### 🎯 30-Second Interview Pitch
> *"We chose a decoupled architecture: React 19 and Tailwind on the frontend for high-performance minimal UI; Node.js and PostgreSQL for fast I/O, multi-tenant auth, and relational CRUD; and Python with FastAPI, LangGraph, ChromaDB, and Mistral for heavy AI and vector compute."*

### 🛠️ Layer Breakdown

| Layer | Technology | Why This Tech? | How It Fits RepScan |
| :--- | :--- | :--- | :--- |
| **Frontend** | **React 19 + TypeScript + Vite** | Blazing-fast compilation, strict type safety, modular components. | Powers the responsive multi-tenant dashboard and review inspection views. |
| **Styling** | **Tailwind CSS v4** | Handcrafted dark minimal design with zero runtime overhead. | Eliminates bloated CSS files and matches modern developer aesthetic. |
| **Animation** | **GSAP + ScrollTrigger** | Hardware-accelerated 60fps animations. | Provides smooth scroll-linked timeline animations and canvas backgrounds. |
| **API Gateway** | **Node.js + Express** | High-throughput, non-blocking async I/O. | Handles client auth, JWT sessions, route validation, and database pooling. |
| **Database** | **PostgreSQL (Supabase)** | Strict ACID compliance, relational integrity, fast aggregations. | Stores users, businesses, reviews, sentiment metrics, and competitor benchmarks. |
| **AI Service** | **Python + FastAPI** | Native AI/ML ecosystem, fast async endpoints, Pydantic schemas. | Runs the LangGraph RAG agent, embeddings, and report generation microservices. |
| **RAG Agent** | **LangGraph + LangChain** | State machine architecture with multi-turn memory. | Controls RAG execution with deterministic nodes and guardrail validation. |
| **LLM** | **Mistral AI (`mistral-large`)** | High reasoning capability, strict JSON schema output, low latency. | Generates structured executive briefings at a fraction of GPT-4o's cost. |
| **Vernacular AI**| **Sarvam AI** | Purpose-built language models for Indian regional languages. | Translates code-mixed Hinglish and regional dialects with high fidelity. |
| **Vector DB** | **ChromaDB** | Fast, lightweight dense vector storage. | Performs semantic similarity search over reviews scoped by tenant `business_id`. |

---

## 4. What Tech Approaches Did We Consider?

### 🎯 30-Second Interview Pitch
> *"We made 4 key architectural decisions: decoupling the web gateway from AI compute, using LangGraph instead of linear chains, using hybrid retrieval instead of vector-only search, and staging scraping asynchronously in the background."*

### ⚖️ The 4 Major Tradeoffs

#### 1. Decoupled Microservices vs. Single Monolith
- **Considered**: A single Python monolith or single Node.js monolith.
- **Tradeoff**: Node.js is superior for async web traffic, auth, and DB CRUD. Python is vastly superior for AI libraries, ChromaDB, and LangGraph.
- **Decision**: **Decoupled Architecture**: Node.js handles API gateway & database CRUD; Python FastAPI handles AI compute.

#### 2. LangGraph StateGraph vs. Linear RAG Chains
- **Considered**: A standard linear LangChain LCEL pipeline (`query -> retrieve -> generate`).
- **Tradeoff**: Linear chains break on edge cases (like new accounts with 0 reviews) and cannot enforce post-generation validation.
- **Decision**: **LangGraph StateGraph**: A 4-node state machine with fast-path exits for empty states and post-generation source verification.

#### 3. Hybrid Retrieval (SQL + Vectors) vs. Vector-Only RAG
- **Considered**: Dumping all reviews into a vector database and asking the LLM: *"How many 1-star reviews did we get?"*
- **Tradeoff**: Vector search cannot do math. The LLM retrieves 8 random reviews and hallucinates the numbers.
- **Decision**: **Hybrid Retrieval**: PostgreSQL computes exact numbers (counts, star averages, sentiment percentages); ChromaDB finds semantic review excerpts. Both are passed to the prompt.

#### 4. Asynchronous Staging vs. Synchronous Client Scraping
- **Considered**: Scraping Google Maps reviews live when a user loads the dashboard.
- **Tradeoff**: Scraping takes 15–45 seconds. Synchronous calls cause HTTP timeouts and horrible UX.
- **Decision**: **Staged Ingestion**: Scrapers write raw reviews to a database staging table, and background workers process them asynchronously.

---

## 5. How Do Different Components Communicate?

### 🎯 30-Second Interview Pitch
> *"Communication follows a clean 3-tier pattern: Client to Node.js via HTTPS REST with JWTs; Node.js to PostgreSQL via connection pooling; and Node.js to Python AI via internal REST with shared secret headers and Pydantic/Zod schema validation."*

### 📡 Communication Flow

```
[ Client (React 19) ]
        │
        │  HTTPS / REST (JWT Bearer Token)
        ▼
[ API Gateway (Node.js / Express) ]
        │
        ├───────────────────────────────────────────┐
        │ PostgreSQL Protocol (Supabase Pooling)    │ Internal HTTP / REST
        ▼                                           ▼
[ Database (PostgreSQL) ]                  [ AI Service (Python / FastAPI) ]
  - businesses, feedback                     - LangGraph RAG Engine
  - weekly_metrics, competitors              - ChromaDB Vector Store
                                                    │
                                                    ├──────────────┬──────────────┐
                                                    ▼              ▼              ▼
                                                Mistral AI     Sarvam AI      ChromaDB
```

- **Client $\rightarrow$ Backend**: React calls Node.js REST endpoints passing JWT tokens in the `Authorization` header.
- **Backend $\rightarrow$ Database**: Node.js queries Supabase PostgreSQL using connection pooling scoped by `business_id`.
- **Backend $\rightarrow$ AI Service**: Node.js sends structured JSON payloads to Python FastAPI over internal HTTP with shared API secret headers.
- **AI Service $\rightarrow$ External LLMs**: Python uses async HTTPX with connection pooling and retries to call Mistral AI and Sarvam AI.

---

## 6. What Happens from User Action to Response?

### 🎯 Lifecycle A: Asking a Question in the AI Chat
*Scenario: An operator asks: "Why are wait times spiking this week?"*

1. **User Action**: The operator types the question in the dashboard and clicks Send.
2. **Gateway Authentication**: React sends `POST /api/v1/chat` to Node.js with the query, active `business_id`, and JWT.
3. **Structured Metrics Query**: Node.js queries PostgreSQL for the business's exact numbers (total reviews, average star rating, top themes, date range).
4. **Handoff to AI Service**: Node.js sends the question + conversation history + PostgreSQL numbers to Python FastAPI (`POST /api/v1/chat`).
5. **LangGraph Execution**:
   - `prepare_query`: Validates input and filters.
   - `retrieve_context`: Queries ChromaDB for the 8 most relevant review excerpts for this business.
   - `generate_grounded_answer`: Injects SQL numbers + review excerpts into Mistral AI using structured Pydantic output (`LLMRagOutput`).
   - `verify_and_format_proof`: Verifies returned review IDs against real database IDs, cleans any leaked UUIDs, and calculates confidence (`High`/`Medium`/`Low`).
6. **Delivery**: Python returns JSON $\rightarrow$ Node.js logs trace $\rightarrow$ React renders a clean executive briefing with verified citations.

---

### 🎯 Lifecycle B: Continuous Review Ingestion
*Scenario: Background job runs daily to sync customer reviews.*

1. **Trigger**: Scheduled cron job triggers `syncBusinessReviews()`.
2. **Extraction**: Google Places API or Apify Instagram Actor fetches new reviews.
3. **Staging**: Raw reviews are saved to PostgreSQL `feedback` table with `status = 'pending'`.
4. **AI Processing**: Node.js sends the batch to Python `POST /api/v1/feedback/process`:
   - **Sarvam AI** detects the language; translates Hinglish/regional slang into English.
   - Model extracts sentiment score and operational themes.
   - **ChromaDB** creates and stores vector embeddings tagged with `business_id`.
5. **Metric Calculation**: Node.js updates records to `analyzed` and recalculates week-over-week complaint velocity. If wait-time complaints spike by $>+20\%$, a surge alert is triggered.

---

## 7. What Happens When Something Breaks?

### 🎯 30-Second Interview Pitch
> *"We designed multiple layers of defense: circuit breakers and statistical fallbacks if external LLMs fail, zero-review fast-paths to avoid hallucinations on empty accounts, exponential backoff retries for translation APIs, and regex sanitization to catch leaked IDs."*

### 🛡️ Failure Scenarios & Mitigations

```
┌─────────────────────────────────┬────────────────────────────────────────────────────────┐
│ WHAT BROKE?                     │ HOW REPSCAN HANDLES IT AUTOMATICALLY                   │
├─────────────────────────────────┼────────────────────────────────────────────────────────┤
│ Mistral AI API is Down (503)   │ Circuit breaker triggers: returns a friendly error to  │
│                                 │ the user while keeping PostgreSQL dashboards working.  │
├─────────────────────────────────┼────────────────────────────────────────────────────────┤
│ Sarvam Translation Rate Limited │ Exponential backoff with jitter (3 retries). If still  │
│                                 │ failing, saves original text and flags for later sync. │
├─────────────────────────────────┼────────────────────────────────────────────────────────┤
│ Business Has Zero Reviews       │ Fast-path guardrail: intercepts query before calling   │
│                                 │ LLM, saves token costs, and returns onboarding prompt. │
├─────────────────────────────────┼────────────────────────────────────────────────────────┤
│ LLM Hallucinates a Review ID    │ Verification node drops any citations not present in   │
│                                 │ the retrieved candidate list; lowers confidence score. │
├─────────────────────────────────┼────────────────────────────────────────────────────────┤
│ Database Connection Spike       │ Supabase Supavisor connection pooling prevents         │
│                                 │ pool exhaustion and manages queued connections.        │
└─────────────────────────────────┴────────────────────────────────────────────────────────┘
```

---

## 8. Complete Architecture & System Workflow

```mermaid
graph TD
    subgraph Tier1 ["1. CLIENT TIER (React 19 + Vite)"]
        UI["Landing Page & Dashboard UI"]
        State["Multi-Tenant BusinessContext"]
        UI --- State
    end

    subgraph Tier2 ["2. GATEWAY TIER (Node.js / Express / TypeScript)"]
        AuthMid["JWT Auth & Tenant Scoping"]
        AnalyticsEngine["Analytics & Complaint Velocity Engine"]
        IngestionEngine["Review Ingestion & Scheduler"]
        AIClient["Internal AI Service Client"]
        
        AuthMid --> AnalyticsEngine
        AuthMid --> IngestionEngine
        AuthMid --> AIClient
    end

    subgraph Tier3 ["3. DATABASE TIER (Supabase PostgreSQL)"]
        DB_Biz["businesses"]
        DB_Feedback["feedback (Normalized & Translated)"]
        DB_Metrics["weekly_metrics (Friction Spikes)"]
        DB_Comp["competitors (Local Radius Benchmarks)"]
    end

    subgraph Tier4 ["4. AI SERVICE TIER (Python FastAPI)"]
        RAGAgent["LangGraph RAG Assistant"]
        Chroma["ChromaDB Vector Store"]
        Sarvam["Sarvam AI (LID & Translation)"]
        Mistral["Mistral AI (Structured LLM)"]
        
        RAGAgent --> Chroma
        RAGAgent --> Mistral
    end

    subgraph Tier5 ["5. EXTERNAL DATA PROVIDERS"]
        GoogleMaps["Google Places API"]
        Instagram["Instagram Graph / Apify"]
    end

    %% Connections
    Tier1 <==>|HTTPS / JSON REST| Tier2
    AnalyticsEngine <==>|SQL Queries| Tier3
    IngestionEngine <==>|Batch Staging| Tier3
    AIClient <==>|Internal REST| Tier4
    IngestionEngine <==>|Fetch Reviews| Tier5
```

---

## 9. RAG Agent Complete Workflow (LangGraph)

The RAG assistant in RepScan is built with **LangGraph** as a 4-node state machine that enforces strict zero-hallucination guardrails:

```mermaid
flowchart LR
    A["Node 1:<br/>prepare_query"] --> B["Node 2:<br/>retrieve_context"]
    B --> Check{"0 Reviews?"}
    Check -- Yes --> Fast["Fast-Path:<br/>Onboarding Prompt"]
    Check -- No --> C["Node 3:<br/>generate_answer"]
    C --> D["Node 4:<br/>verify_proof"]
    D --> End([Clean Executive Brief])
    Fast --> End
```

### 🔍 Step-by-Step Node Breakdown

1. **Node 1: `prepare_query_node`**:
   - Sanitizes user input and parses active filters (dates, platforms, star ratings).
2. **Node 2: `retrieve_context_node` (Hybrid Retrieval)**:
   - Queries ChromaDB for the 8 most relevant semantic review excerpts for this `business_id`.
   - Combines these with exact quantitative metrics pre-calculated from PostgreSQL.
3. **Node 3: `generate_grounded_answer_node`**:
   - If 0 reviews exist, triggers the **fast-path exit** immediately (saving token cost).
   - Injects structured metrics and review excerpts into Mistral AI.
   - Enforces a Pydantic schema (`LLMRagOutput`) requiring an executive overview, root-cause themes, evidence quotes, and action recommendations.
4. **Node 4: `verify_and_format_proof_node` (Guardrails)**:
   - **Regex Sanitization**: Strips any leaked database UUIDs from the text.
   - **Source Verification**: Verifies that every cited review actually exists in the retrieved documents; drops any hallucinated references.
   - **Confidence Calculation**: Computes `High`, `Medium`, or `Low` based on review volume and data completeness.

---

## 10. How Will You Scale It?

### 🎯 30-Second Interview Pitch
> *"To scale from hundreds of businesses to hundreds of thousands, we scale across 5 pillars: PostgreSQL range and hash partitioning, migrating ChromaDB to a distributed Qdrant cluster, using Redis BullMQ workers for scraping, adding semantic caching to answer repeated queries in 10ms, and deploying on auto-scaling containers."*

### 🚀 The 5 Scaling Pillars

1. **Database Scaling (PostgreSQL)**:
   - **Table Partitioning**: Partition the `feedback` table by month (`created_at`) and hash-partition by `business_id`.
   - **Read Replicas**: Direct heavy analytics queries (weekly metric aggregation, competitor benchmarking) to read-only replicas.
   - **Connection Pooling**: Use **Supavisor** / **PgBouncer** in transaction mode to handle tens of thousands of concurrent connections.
2. **Vector Store Scaling**:
   - Migrate ChromaDB to a distributed vector database like **Qdrant** or **Milvus** with multi-tenant payload filtering (`tenant_id = business_id`).
   - Configure HNSW indexing ($M=16, efConstruction=100$) for sub-50ms search across millions of review embeddings.
3. **Distributed Background Queues**:
   - Offload review scraping and translation batches to **Redis + BullMQ** (Node) or **Celery** (Python) with automated retries and domain rate-limiting.
4. **Multi-Tier Semantic Caching**:
   - Use Redis to cache query embeddings. If a clinic manager asks a question identical or semantically similar ($>0.96$ cosine similarity) to a recent query, serve the cached answer in $<10\text{ms}$ with zero LLM API cost.
5. **Containerized Multi-Region Deployment**:
   - Deploy backend and AI services in Docker containers on Kubernetes (EKS/GKE) with Horizontal Pod Autoscaling (HPA) driven by CPU and request rate.

---

## 💡 Quick 1-Paragraph Interview Pitch

> *"RepScan is a multi-tenant customer intelligence platform that solves the regional language and lagging-indicator problem for physical businesses. Unlike generic review dashboards that show vague sentiment percentages, RepScan translates code-mixed vernacular (like Hinglish) using Sarvam AI, groups customer feedback into operational departments, tracks week-over-week complaint velocity surges, and features an executive LangGraph RAG assistant that grounds every answer in verifiable citations with zero hallucination."*
