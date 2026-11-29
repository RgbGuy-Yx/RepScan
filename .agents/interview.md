# RepScan — Complete Technical Architecture & System Design Interview Guide

> **Project Overview**: **RepScan** is a multi-tenant, AI-powered customer reputation intelligence platform engineered for physical and local service businesses (hospitals, clinics, restaurants, retail chains). It continuously ingests reviews and social feedback from Google Maps and Instagram, understands regional and code-mixed languages (like Hinglish), detects emerging friction surges before ratings plunge, benchmarks neighboring competitors, and features an executive LangGraph-powered RAG assistant with strict citation grounding.

---

## 1. What Problem Am I Solving?

### The Core Problem
Local consumer-facing businesses (such as healthcare clinics, hospitality groups, and multi-location retail) live and die by their customer reviews. However, existing review management and sentiment tools (e.g., Birdeye, Podium, generic sentiment dashboards) suffer from **four critical flaws**:

1. **The Regional Language & Code-Mixing Blindspot**:
   - In dynamic markets like India and Southeast Asia, real customers rarely leave reviews in textbook, formal English. Instead, they write in code-mixed vernacular like **Hinglish**, **Telugish**, or regional slang (e.g., *"Doctor consultation chaala baavundi, but billing counter pe 35 min lag gaye"*).
   - Standard NLP sentiment models misclassify or completely fail on code-mixed syntax, leading to incorrect sentiment scores and unparsed critical feedback.

2. **Vague Sentiment Percentages vs. Operational Root Causes**:
   - Telling a clinic director that their sentiment is "78% positive" provides **zero actionable insight**.
   - An operational leader needs to know: *Which exact department has a bottleneck?* Is it pharmacy billing, valet parking, or waiting times? Generic dashboards aggregate sentiment into meaningless pie charts instead of isolating the operational root cause.

3. **Complaint Velocity & Lagging Indicators**:
   - By the time a business's public Google Maps score drops from 4.8 to 4.2 stars, **dozens of customers have already churned**.
   - Public star ratings are a lagging indicator. Operators need a **leading indicator**: an early-warning telemetry system that detects sudden spikes in specific complaint velocity ($\Delta \text{Volume}_{\text{theme}} / \text{Baseline}$) over a rolling 7-day window.

4. **The LLM Hallucination & Evidence Deficit**:
   - When traditional generative AI tools produce summaries like *"Customers love the doctors but complain about waiting times"*, operators cannot act on it because there is no proof trail.
   - Operators cannot reprimand staff or alter clinical workflows based on an AI summary without knowing: *Who said it? When? On which platform? What was the exact verbatim text?*

### RepScan's Solution
RepScan provides an end-to-end intelligence pipeline that:
- Ingests reviews continuously from Google Maps and Instagram.
- Uses **Sarvam AI** Language Identification (LID) and translation to accurately interpret regional dialects and code-mixed slang into structured English without losing emotional nuance.
- Groups reviews into operational department themes and tracks complaint velocity spikes.
- Provides a **LangGraph-driven RAG Intelligence Assistant** that delivers structured executive briefings grounded strictly in verifiable customer citations.

---

## 2. What Was the Outcome?

### Quantitative & Architectural Outcomes
1. **Multi-Dialect Coverage (10+ Indic Languages)**:
   - Integrated specialized LID and translation models supporting Hindi, Telugu, Tamil, Kannada, Bengali, Marathi, Gujarati, Punjabi, Malayalam, and Odia.
   - Preserves 100% of contextual sentiment on code-mixed reviews (Hinglish/Telugish) that standard English LLMs miscategorize.
2. **Automated Root-Cause Isolation**:
   - Reviews are automatically categorized into operational clusters (e.g., Wait Times, Billing, Staff Courtesy, Cleanliness, Food Quality) with zero manual tagging.
3. **Complaint Velocity Early Warning**:
   - Implemented statistical velocity tracking ($\Delta \text{Week-over-Week}$) that alerts operators when negative friction in a specific department surges by $+20\%$ or more before public ratings plunge.
4. **Zero-Hallucination Grounded AI Assistant**:
   - Built a LangGraph agent that rejects hallucinated reviews, binds every insight to exact review citations, sanitizes technical database artifacts, and calculates deterministic confidence levels (`High`, `Medium`, `Low`).
5. **Local Competitor Radar**:
   - Automated geographic radius tracking (3km to 10km) that benchmarks star rating leads, review volume deltas, and competitive strengths against neighboring rivals.
6. **Automated Executive Briefings**:
   - Automated generation of weekly intelligence summaries and downloadable branded executive PDFs for business stakeholders.

---

## 3. What Tech Stack Did I Choose, Why, and How It Suits the Project

| Layer | Technology | Why Chosen & Why Suited |
| :--- | :--- | :--- |
| **Frontend** | **React 19 + TypeScript + Vite** | Blazing-fast compilation, strict type safety across shared schemas, modern component composition, and optimal bundle size for responsive dashboards. |
| **Styling & UI** | **Tailwind CSS v4** | Handcrafted dark minimal design system (`#0a0a0a` canvas, `#171717` surfaces, `#262626` borders, `#4ade80` accent). Eliminates CSS bloat with zero runtime overhead. |
| **Animation** | **GSAP (GreenSock) + ScrollTrigger** | Hardware-accelerated 60fps animations for scroll-driven timelines, interactive state transitions, and canvas background choreography that standard CSS cannot match. |
| **Backend API Gateway** | **Node.js + Express + TypeScript** | Non-blocking, event-driven async I/O ideal for managing concurrent API traffic, multi-tenant authentication, webhook handling, and REST routing. |
| **Relational Database** | **PostgreSQL (Supabase)** | Strict ACID compliance, relational integrity across multi-tenant schemas (`users`, `businesses`, `feedback`, `competitors`), and robust SQL aggregation capabilities. |
| **AI / RAG Microservice** | **Python 3.11 + FastAPI** | Native home for the AI/ML ecosystem. FastAPI provides high-speed async endpoints with native Pydantic schema validation for LLM payloads. |
| **RAG Orchestration** | **LangGraph + LangChain** | StateGraph state machine architecture allows cyclical node workflows, persistent multi-turn memory (`MemorySaver`), and deterministic guardrail validation. |
| **LLM Provider** | **Mistral AI (`mistral-large` / `mistral-small`)** | Superior reasoning, strict adherence to structured JSON schemas (`with_structured_output`), low latency, and highly cost-effective token economics compared to GPT-4o. |
| **Vernacular / Code-Mixed AI** | **Sarvam AI** | Purpose-built language models trained on Indian dialects, providing high accuracy on code-mixed translation (Hinglish/Telugish) that mainstream LLMs mangle. |
| **Vector Database** | **ChromaDB** | High-performance, lightweight dense vector storage for semantic review similarity search, filtered by tenant `business_id` and date bounds. |
| **Data Ingestion** | **Google Places API & Apify Instagram Actors** | Automated extraction of public reviews, ratings, and Instagram comment threads with zero client-side API configuration required. |

---

## 4. What Technical Approaches Did We Consider? (Tradeoffs & Decisions)

### 1. Decoupled Microservices vs. Single Monolith
- **Option Considered A**: Monolithic Python application (FastAPI for both API/CRUD and AI).
  - *Tradeoff*: Python handles high-concurrency connection pooling, session management, and relational CRUD with higher memory overhead and less concurrency efficiency than Node.js.
- **Option Considered B**: Monolithic Node.js application (using LangChain.js and JS vector stores).
  - *Tradeoff*: Python's AI ecosystem (LangGraph, ChromaDB, Hugging Face, PyDantic, data science tooling) is substantially more mature, stable, and feature-rich than JavaScript equivalents.
- **Decision**: **Decoupled Architecture**: Node.js/Express acts as the client-facing API Gateway and transactional data hub; Python/FastAPI acts as the isolated, stateless AI compute engine.

### 2. LangGraph StateGraph vs. Linear RAG Chains
- **Option Considered**: Standard linear retrieval chain (`RetrievalQA` or sequential LCEL pipe).
  - *Tradeoff*: Linear chains fail gracefully when handling edge cases like 0 reviews (empty state), filter mismatches, or multi-turn conversational follow-ups.
- **Decision**: **LangGraph StateGraph**: Models the RAG assistant as a deterministic 4-node state machine (`prepare_query` $\rightarrow$ `retrieve_context` $\rightarrow$ `generate_grounded_answer` $\rightarrow$ `verify_and_format_proof`). This allows fast-path zero-review short-circuiting, source verification guardrails, and conversation persistence via `MemorySaver`.

### 3. Hybrid Retrieval (Relational Metrics + Vector Search) vs. Vector-Only RAG
- **Option Considered**: Dumping all reviews into a vector database and asking the LLM to aggregate numbers (e.g., *"How many 1-star reviews did we receive this month?"*).
  - *Tradeoff*: Vector databases cannot perform exact mathematical aggregations. The LLM would retrieve 8 sample reviews and hallucinate total counts and percentages.
- **Decision**: **Hybrid Retrieval**: PostgreSQL is the single source of truth for exact quantitative metrics (counts, star ratings, date bounds, sentiment percentages), while ChromaDB handles semantic similarity search for qualitative themes. The prompt injects both.

### 4. Direct Client Scraping vs. Server-Side Staged Ingestion
- **Option Considered**: Fetching reviews synchronously in the frontend during user login.
  - *Tradeoff*: Third-party scraping can take 15–45 seconds and easily hits rate limits or timeouts, destroying user experience.
- **Decision**: **Asynchronous Ingestion Pipeline**: Reviews are fetched server-side into a raw staging table, normalized, passed to Sarvam AI for translation, and embedded in background batches.

---

## 5. How Do Different Components Communicate?

```
┌────────────────────────────────────────────────────────────────────────┐
│                          COMMUNICATION TOPOLOGY                        │
└────────────────────────────────────────────────────────────────────────┘

 [ Client Frontend (React 19) ]
         │
         │  HTTPS / JSON (REST) + Bearer JWT Auth
         ▼
 [ API Gateway / Backend (Node.js / Express) ]
         │
         ├───────────────────────────────────────────┐
         │ PostgreSQL Protocol                       │ Internal HTTP / REST
         │ (Supabase Client + RLS)                   │ Shared API Secret + Pydantic/Zod Schemas
         ▼                                           ▼
 [ Relational DB (PostgreSQL) ]             [ AI Service (Python / FastAPI) ]
   - Businesses, Users, Feedback              - LangGraph RAG Agent
   - Analyzed Metrics, Competitors            - ChromaDB Vector Store
                                                     │
                                                     ├───────────────┬───────────────┐
                                                     ▼               ▼               ▼
                                                Mistral AI       Sarvam AI       ChromaDB
                                                (Chat/RAG)      (LID/Translate)  (Embeddings)
```

1. **Client to Backend**:
   - React communicates with Node.js via secure HTTPS REST endpoints.
   - Authentication is handled using Supabase Auth JWTs passed in `Authorization: Bearer <token>` headers.
2. **Backend to Database**:
   - Node.js connects to PostgreSQL using Supabase client pooling.
   - Multi-tenancy is enforced at the query level using `business_id` scoping and relational foreign keys.
3. **Backend to AI Microservice**:
   - Service-to-service internal REST communication over a private network.
   - Node.js sends structured JSON payloads (`RagChatServicePayload`, `FeedbackProcessPayload`) validated by TypeScript schemas; FastAPI validates them using Pydantic models.
4. **AI Microservice to External Providers**:
   - Python uses `httpx.AsyncClient` with connection pooling, timeouts (90s), and exponential retries to call Mistral AI and Sarvam AI APIs.

---

## 6. What Happens from User Action to Response? (End-to-End Lifecycles)

### Lifecycle A: The RAG Assistant Query ("Why are wait times spiking this week?")

```mermaid
sequenceDiagram
    autonumber
    actor User as Operator
    participant FE as Frontend (React 19)
    participant BE as Backend (Node.js)
    participant PG as PostgreSQL (Supabase)
    participant AI as AI Service (FastAPI)
    participant VEC as ChromaDB
    participant LLM as Mistral AI

    User->>FE: Types query: "Why are wait times spiking?"
    FE->>BE: POST /api/v1/chat (query, business_id, token)
    BE->>BE: Validate JWT & verify tenant permissions
    BE->>PG: Query structured metrics (review count, avg rating, theme counts)
    PG-->>BE: Returns exact SQL counts & distributions
    BE->>AI: POST /api/v1/chat (query, history, structured_metrics, filters)
    
    rect rgb(20, 20, 20)
        Note over AI,LLM: LangGraph StateMachine Execution
        AI->>AI: Node 1 (prepare_query): Validate filters & sanitize state
        AI->>VEC: Node 2 (retrieve_context): Dense embedding search (k=8)
        VEC-->>AI: Returns 8 relevant reviews with raw_item_ids
        AI->>LLM: Node 3 (generate_grounded_answer): Structured prompt with exact context
        LLM-->>AI: Returns Pydantic structured output (answer, sources, confidence)
        AI->>AI: Node 4 (verify_and_format_proof): Check raw_item_ids, sanitize UUIDs, compute confidence
    end

    AI-->>BE: Returns RagChatResponse JSON
    BE->>PG: Optionally logs query trace for audit
    BE-->>FE: 200 OK with clean markdown briefing & verified sources
    FE-->>User: Renders formatted executive brief with citation tags
```

---

### Lifecycle B: Review Ingestion & Multi-Dialect Processing

```mermaid
sequenceDiagram
    autonumber
    participant CRON as Scheduler / Webhook
    participant BE as Backend (Node.js)
    participant EXT as Google Places / Apify
    participant PG as PostgreSQL
    participant AI as AI Service (FastAPI)
    participant SAR as Sarvam AI (LID & Translate)
    participant VEC as ChromaDB

    CRON->>BE: Trigger sync for Business
    BE->>EXT: Fetch latest public reviews
    EXT-->>BE: Raw review objects (Google Maps / Instagram)
    BE->>PG: Batch insert into staging table (status = 'pending')
    BE->>AI: POST /api/v1/feedback/process (batch of raw items)
    
    loop For Each Raw Review
        AI->>SAR: Detect language code & code-mixing (LID)
        alt Language is Indic or Code-Mixed (Hinglish/Telugish)
            AI->>SAR: Translate to formal English
            SAR-->>AI: Return translated text & confidence
        else English
            AI->>AI: Pass through original text
        end
        AI->>AI: Classify sentiment score & operational themes
        AI->>VEC: Generate embeddings & store with business metadata
    end

    AI-->>BE: Processed feedback records (sentiment, themes, translation)
    BE->>PG: Update feedback table & recompute weekly complaint velocity
    BE->>PG: Trigger surge alert if friction velocity > +20%
```

---

## 7. What Happens When Something Breaks? (Failure Modes & Resilience)

| Failure Scenario | Impact | Built-in Mitigation & Resilience Strategy |
| :--- | :--- | :--- |
| **External AI Provider Outage (Mistral down/503)** | AI Chat unavailable | **Circuit Breaker & Fallback**: Caught in `generate_grounded_answer_node`. The system returns an `AIServiceException` with user-friendly messaging while falling back to PostgreSQL statistical metrics so dashboards remain fully operational. |
| **Sarvam AI Rate Limit / Timeout** | Ingestion pipeline translation bottleneck | **Exponential Backoff with Jitter**: In `sarvam.py`, calls use retries with exponential backoff. If translation fails, raw content is preserved with `is_translated = False`, allowing sentiment extraction to proceed on fallback models without dropping the review. |
| **Zero Reviews / New Tenant Onboarding** | Querying a business with no data | **Zero-Review Guardrail Fast-Path**: Intercepted in `generate_grounded_answer_node` before reaching the LLM. Returns an onboarding response saving token cost and avoiding hallucinations. |
| **LLM Leaking Internal Database IDs** | Messy UI containing UUID strings | **Regex Sanitization Guardrail**: In Node 4 (`verify_and_format_proof`), regular expressions actively strip raw UUIDs and technical artifacts from the answer text before sending it to the client. |
| **Database Connection Pool Exhaustion** | Backend slowdown under spike load | **Connection Management**: Supabase Supavisor connection pooling with strict timeout parameters and transactional rollbacks to prevent dirty reads. |
| **Frontend Network Failure / Token Expiry** | User action fails | **Axios Interceptors & Error Boundaries**: Client automatically refreshes expired sessions or redirects to `/sign-in` without crashing the application shell. |

---

## 8. Complete Architecture and Workflow of the System

```mermaid
graph TD
    subgraph ClientLayer ["1. CLIENT TIER (Browser / React 19)"]
        UI["Landing & Dashboard UI"]
        GSAP["GSAP Animation Engine"]
        Context["BusinessContext (Multi-Tenant State)"]
        UI --> Context
    end

    subgraph GatewayLayer ["2. API GATEWAY TIER (Node.js / Express / TypeScript)"]
        Auth["Auth & Multi-Tenant Middleware"]
        Router["Express Routers (/api/v1)"]
        AnalyticsSvc["Analytics & Velocity Engine"]
        IngestionSvc["Platform Ingestion Service"]
        AISvcProxy["AI Service Client (HTTP/REST)"]
        
        Router --> Auth
        Auth --> AnalyticsSvc
        Auth --> IngestionSvc
        Auth --> AISvcProxy
    end

    subgraph DataLayer ["3. PERSISTENCE TIER (Supabase / PostgreSQL)"]
        PG_Biz["businesses"]
        PG_Feedback["feedback (Normalized & Translated)"]
        PG_Metrics["weekly_metrics (Complaint Velocity)"]
        PG_Comp["competitors (Geo-Radius Benchmarks)"]
    end

    subgraph AIServiceLayer ["4. AI & INTELLIGENCE TIER (Python / FastAPI)"]
        RAGRouter["/api/v1/chat (LangGraph Engine)"]
        FeedbackRouter["/api/v1/feedback/process"]
        BriefRouter["/api/v1/briefs/generate"]
        
        LangGraph["LangGraph StateGraph"]
        ChromaStore["ChromaDB Vector Store"]
        SarvamModule["Sarvam AI (LID & Translation)"]
        MistralModule["Mistral AI (Structured LLM)"]
        
        RAGRouter --> LangGraph
        FeedbackRouter --> SarvamModule
        LangGraph --> ChromaStore
        LangGraph --> MistralModule
    end

    subgraph ExternalSources ["5. EXTERNAL DATA & MODEL PROVIDERS"]
        GoogleMaps["Google Places API / Maps Crawler"]
        Instagram["Instagram Graph / Apify"]
        MistralAPI["Mistral AI API"]
        SarvamAPI["Sarvam API"]
    end

    %% Wiring
    ClientLayer <-->|HTTPS / REST| GatewayLayer
    AnalyticsSvc <-->|SQL Queries| DataLayer
    IngestionSvc <-->|Staging Inserts| DataLayer
    AISvcProxy <-->|Internal REST| AIServiceLayer
    IngestionSvc <--> ExternalSources
    MistralModule <--> MistralAPI
    SarvamModule <--> SarvamAPI
```

---

## 9. RAG Agent Complete and Detailed Workflow

The conversational intelligence assistant in RepScan is built on **LangGraph**, executing a multi-stage **StateGraph** with strict grounding guardrails.

```mermaid
flowchart TD
    START([User Query Submitted]) --> Node1["Node 1: prepare_query_node<br/>• Sanitize input<br/>• Parse tenant filters (date, rating, platform)"]
    
    Node1 --> Node2["Node 2: retrieve_context_node<br/>• Run ChromaDB dense vector search (k=8)<br/>• Bind PostgreSQL structured context"]
    
    Node2 --> CheckZero{"Zero Reviews in Context?"}
    
    CheckZero -- Yes --> FastPath["Fast-Path Zero-Review Guardrail<br/>• Return friendly onboarding message<br/>• Set Confidence: Low<br/>• Skip LLM call (Save Tokens)"]
    
    CheckZero -- No --> Node3["Node 3: generate_grounded_answer_node<br/>• Format executive brief context<br/>• Inject conversation history<br/>• Invoke Mistral AI with Pydantic Structured Output<br/>• Temperature = 0.1"]
    
    Node3 --> Node4["Node 4: verify_and_format_proof_node<br/>• Sanitize leaked technical UUIDs via Regex<br/>• Validate returned sources against ChromaDB IDs<br/>• Calculate deterministic confidence (High/Med/Low)<br/>• Append verified citations"]
    
    FastPath --> END([Return RagChatResponse])
    Node4 --> END
```

### Detailed Node Breakdown

#### 1. `prepare_query_node`
- Extracts the raw user query, active tenant `business_id`, date filters, platform filters, and conversation history.
- Normalizes query strings and ensures all inputs conform to `RagChatState`.

#### 2. `retrieve_context_node`
- Invokes the `retriever_runnable` which executes a hybrid retrieval:
  - **Vector Retrieval**: Queries ChromaDB with the semantic embedding of the query filtered strictly by `business_id`.
  - **Relational Context**: Binds the structured metrics pre-calculated from PostgreSQL (total review count, average star rating, sentiment breakdown, top operational themes).

#### 3. `generate_grounded_answer_node`
- **Zero-Review Fast-Path**: If `total_reviews == 0`, immediately short-circuits with a friendly onboarding response without calling the LLM.
- **System Prompt & Tone**: Instructs the model to act as an executive operations advisor:
  - Structure answers into: **Executive Overview**, **Core Themes/Issues**, and **Recommended Action Steps**.
  - BANS inventing quotes or outputting raw database UUIDs.
- **Pydantic Structured Output**:
  ```python
  class LLMRagOutput(BaseModel):
      answer: str
      claimed_confidence: Literal["High", "Medium", "Low"]
      limitation_note: str | None
      sources: list[dict[str, Any]]
  ```

#### 4. `verify_and_format_proof_node`
- **Regex Cleaning**: Strips any leaked database IDs or raw formatting glitches using regular expression replacements.
- **Source Verification**: Cross-checks every entry in `sources` against the retrieved candidate documents in `retrieved_docs`. Drops any fabricated references.
- **Confidence Computation**:
  - `High`: $\ge 5$ matching retrieved reviews with data across the requested timeframe.
  - `Medium`: $1$ to $4$ reviews matching, or minor filter constraints.
  - `Low`: Insufficient reviews, empty results, or data gaps.

---

## 10. How Will You Scale It?

When scaling RepScan from hundreds of locations to **hundreds of thousands of locations and millions of reviews**, the architecture scales along five distinct vectors:

### 1. Database Scaling & Partitioning (PostgreSQL)
- **Table Partitioning**: Implement PostgreSQL declarative range partitioning on the `feedback` table by `created_at` (monthly partitions) and hash partitioning by `business_id`.
- **Read Replicas**: Route heavy analytics queries (weekly metric aggregation, trend calculations, competitor benchmarking) to read-only replicas, keeping the primary instance dedicated to writes and transactions.
- **Connection Pooling**: Deploy **Supavisor** / **PgBouncer** in transaction mode to handle tens of thousands of concurrent client connections with minimal memory footprint.

### 2. Vector Store Scaling (ChromaDB $\rightarrow$ Distributed Vector Search)
- **Migrate to Qdrant or Milvus Cluster**: Transition ChromaDB to a horizontally scalable distributed vector database (e.g., Qdrant or Milvus) with native multi-tenant payload filtering (`tenant_id = business_id`).
- **HNSW Index Tuning**: Configure Hierarchical Navigable Small World parameters ($M=16$, $efConstruction=100$) for fast sub-50ms approximate nearest neighbor search over millions of vectors.

### 3. Distributed Asynchronous Task Queue (BullMQ & Celery/Temporal)
- **Decouple Scraping & Processing**: Replace the in-memory Node scheduler with a distributed Redis-backed queue (**BullMQ**) for managing scraper jobs with rate limiting, per-domain concurrency throttles, and automated retry backoffs.
- **Dedicated AI Worker Nodes**: Offload heavy embedding generation, Sarvam translation batches, and PDF report generation to auto-scaling Celery or Temporal worker pools running on GPU/high-throughput compute instances.

### 4. Multi-Tier Semantic Caching
- **Redis Semantic Cache**: Implement semantic caching using cosine similarity threshold ($>0.96$) on query embeddings. If a clinic manager asks a question identical or semantically identical to one asked 10 minutes prior, return the cached structured briefing instantly with zero LLM API cost and $<10\text{ms}$ response time.

### 5. Multi-Region Deployment & Edge Delivery
- **Frontend**: Globally distributed via Edge CDN (Cloudflare / Vercel Edge Network) with immutable asset hashing.
- **API Gateways**: Containerized Docker instances orchestrated across multiple availability zones using Kubernetes (EKS / GKE) with Horizontal Pod Autoscaling (HPA) driven by CPU and request rate metrics.

---

## Quick Reference Summary for Interviews

```
"RepScan is a multi-tenant reputation intelligence platform that solves the regional language 
and lagging-indicator problem for physical businesses. 

Unlike generic review dashboards that show vague sentiment percentages, RepScan translates 
code-mixed vernacular (like Hinglish) using Sarvam AI, isolates operational bottlenecks 
into departmental themes, tracks week-over-week complaint velocity surges, and provides 
an executive LangGraph RAG assistant that grounds every answer in verifiable citations with 
zero hallucination."
```
