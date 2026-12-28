/**
 * HLD (High-Level Design) Course Page
 * 8-module course covering scale, storage, services, caching, messaging,
 * reliability, security, and leadership at the system level.
 * Includes animated system diagrams, interview drills, and progress persistence.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle, ArrowRight, BarChart3, BookOpen, Check, ChevronLeft,
  ChevronRight, Cloud, Database, Globe, Layers, Lock, MessageSquare,
  Network, Play, RefreshCw, Server, Shield, ShieldCheck, Volume2, VolumeX, Zap,
} from "lucide-react";
import HldPracticeKit from "./HldPracticeKit";

// ── Types ──────────────────────────────────────────────────────────────────

type Module = {
  id: number;
  weeks: string;
  title: string;
  tag: string;
  summary: string;
  body: string;
  concepts: { name: string; detail: string }[];
  diagram: "scale" | "storage" | "cache" | "queue" | "cdn" | "lb" | "auth" | "observe";
  practice: string;
  deliverable: string;
  interviewSignal: string;
  drill: { question: string; options: { title: string; why: string; verdict: string }[]; best: number };
};

// ── Course data ────────────────────────────────────────────────────────────

const modules: Module[] = [
  {
    id: 1, weeks: "WEEK 01–02", tag: "FOUNDATIONS", title: "Scale and estimation",
    summary: "Learn to reason about capacity before choosing any component.",
    body: "High-level design interviews start with numbers. Before proposing a solution, an interviewer expects you to quantify the load: daily active users, reads per second, writes per second, and storage growth. These numbers drive every architectural choice — whether you need a cache, how many replicas you need, and whether a monolith or service split makes sense at your scale. Back-of-envelope math is a first-class skill, not a warmup exercise.",
    concepts: [
      { name: "Back-of-envelope estimation", detail: "Translate user counts and usage patterns into RPS, storage, and bandwidth numbers. A URL shortener serving 100M users at 1 write per 10 days is about 115 writes/sec and 400 reads/sec — start every design from these two numbers." },
      { name: "Traffic patterns", detail: "Peak-to-average ratio, read-heavy vs. write-heavy workloads, diurnal patterns. A system that handles 10× spikes without 10× cost needs queuing, autoscaling, or shedding strategy." },
      { name: "Storage math", detail: "Object size × daily writes × retention days = storage needed. 1 KB tweet × 500M tweets/day × 5 years ≈ 900 TB. This number decides whether you need object storage, sharding, or tiered archiving." },
      { name: "Latency budget", detail: "Decompose an end-to-end SLA into per-service budgets. If the target is 200 ms and you have 4 service hops plus a DB call, each leg has about 30–40 ms. Anything eating more than its budget needs a cache or rewrite." },
    ],
    diagram: "scale",
    practice: "Estimate the storage and RPS for a Twitter-like system: 500M users, 10% active daily, 2 tweets/day active user, 1 KB per tweet, 10:1 read-to-write ratio. Derive daily writes, RPS, and 5-year storage.",
    deliverable: "An estimation sheet for one of the classic systems (URL shortener, Twitter, YouTube) with DAU, RPS, storage, and bandwidth.",
    interviewSignal: "State your assumptions aloud before calculating. Interviewers want to see your reasoning, not just the final number. When a number surprises you, explain what it implies architecturally.",
    drill: {
      question: "You are designing a URL shortener. Your estimation shows 100 write RPS and 10,000 read RPS. Which is the first architectural choice this drives?",
      options: [
        { title: "Scale the write path: use a distributed database cluster from day one", why: "Writes need durability; a cluster prevents single-point failure.", verdict: "100 writes/sec fits a single DB master comfortably. Over-engineering the write path adds operational cost with no benefit at this scale. Revisit when writes cross 10K/sec." },
        { title: "Add a read cache (Redis) in front of the DB for the redirect path", why: "100:1 read-to-write ratio means redirect lookups dominate. A cache with high hit rate eliminates most DB reads.", verdict: "Correct first step. At 10K reads/sec, even a small Redis instance with a 90% hit rate reduces DB load to 1,000 reads/sec — well within reach of a single replica. This is the highest-leverage, lowest-risk change." },
        { title: "Shard the database immediately across 10 nodes", why: "Future growth requires sharding; set it up now.", verdict: "Sharding adds operational complexity — cross-shard queries, uneven distribution, resharding cost. At 100 writes/sec you don't need it. Plan the sharding key early, but implement it only when a single node is saturated." },
      ],
      best: 1,
    },
  },
  {
    id: 2, weeks: "WEEK 03–04", tag: "STORAGE", title: "Storage and databases",
    summary: "Choose the right storage engine for your access patterns, then design around it.",
    body: "No single database fits every access pattern. The choice between relational, document, wide-column, and graph storage is not about popularity — it is about the read and write shapes the system needs. A product catalog with flexible attributes fits a document store. A financial ledger with strong consistency and joins fits a relational DB. A social graph with billion-edge traversals fits a specialized graph store or an adjacency-list table with careful indexing. Know the trade-off, state it, and defend it.",
    concepts: [
      { name: "Relational vs. NoSQL", detail: "RDBMS gives ACID, flexible queries, and joins at the cost of horizontal scale. NoSQL trades some of that for schema flexibility, horizontal partitioning, and tunable consistency. Choose relational when your write patterns are well-understood and consistency matters. Choose NoSQL when schema evolves rapidly or you need extreme horizontal write scale." },
      { name: "Indexing strategy", detail: "Every index speeds reads and slows writes. Composite indexes serve specific query patterns; B-tree indexes serve range queries; LSM trees (used in Cassandra, RocksDB) optimize write throughput by buffering writes in memory before merging to disk. Know what your query patterns are before designing indexes." },
      { name: "Replication and consistency", detail: "Single-leader replication gives strong read-your-writes consistency but limits write throughput to one node. Multi-leader replication allows writes from multiple regions but requires conflict resolution. Leaderless (Dynamo-style) uses quorum reads and writes — tunable consistency with potential for stale reads." },
      { name: "Sharding / partitioning", detail: "Range sharding is easy to reason about but causes hot spots on sequential keys. Hash sharding distributes load evenly but destroys range query efficiency. Consistent hashing minimizes data movement when nodes are added or removed — the right choice for most horizontally scaled systems." },
    ],
    diagram: "storage",
    practice: "Design the storage layer for a ride-hailing system: trips table (write-heavy), driver location (high-frequency updates), user profiles (mostly reads), and payment records (strict consistency). Which engine for each?",
    deliverable: "A storage decision matrix for one system: entity, volume, access pattern, chosen engine, and the trade-off accepted.",
    interviewSignal: "Name the access pattern before naming the database. Interviewers hear 'use Cassandra' ten times a day; they remember 'this entity is write-heavy with no joins and eventual-consistency is acceptable, so I'd use Cassandra'.",
    drill: {
      question: "You are designing Instagram's feed storage. Each user follows up to 2,000 people. At 500M users, fan-out on write (pushing posts to followers' feeds on creation) vs. fan-out on read (computing the feed at request time) — which do you choose and why?",
      options: [
        { title: "Fan-out on write for all users", why: "Pre-compute feeds so reads are instant O(1) lookups.", verdict: "Works well for typical users (< 500 followers). But a celebrity with 10M followers causes a write storm on every post — 10M cache writes before the response can return. Pure fan-out-on-write breaks for high-cardinality accounts." },
        { title: "Fan-out on read for all users", why: "No pre-computation; merge timelines dynamically at read time.", verdict: "Simple writes, but feed reads require merging up to 2,000 user timelines sorted by timestamp — expensive at 500M users. Only practical with very aggressive caching and low follower counts." },
        { title: "Hybrid: fan-out on write for ordinary users, fan-out on read for celebrities", why: "Pre-compute feeds for accounts with manageable follower counts; merge celebrity posts at read time for high-cardinality accounts.", verdict: "Instagram's actual approach. Define a threshold (e.g., 10K followers). Pre-write feeds for ordinary users. At read time, inject celebrity posts from a separate store and merge. This bounds write amplification while keeping read latency acceptable for all users." },
      ],
      best: 2,
    },
  },
  {
    id: 3, weeks: "WEEK 05–06", tag: "SERVICES", title: "Service decomposition",
    summary: "Split a system into services that evolve independently and fail in isolation.",
    body: "Microservices are not an architectural goal — they are a tool for independent deployment and isolated failure. The right decomposition follows the domain model: services own one bounded context, have their own data store, and communicate over well-defined contracts. Splitting too finely produces a distributed monolith with network overhead and no benefit. Splitting along team boundaries (Conway's law) often produces a more durable structure than splitting along technical layers.",
    concepts: [
      { name: "Bounded context", detail: "A bounded context is the boundary inside which a domain model is internally consistent. 'User' in an identity service and 'User' in a billing service may share a name but carry different data and rules. Crossing the boundary requires explicit translation, not shared tables." },
      { name: "API design", detail: "RESTful APIs express resource state. Event-driven APIs express what happened. gRPC fits internal service-to-service calls where schema is well-controlled and low latency matters. GraphQL fits clients that need flexible field selection. Choose based on who the consumer is and how the contract will evolve." },
      { name: "Service communication patterns", detail: "Synchronous calls (HTTP/gRPC) are simple but couple availability — if B is down, A's request fails. Async messaging (Kafka, SQS) decouples producers and consumers but adds ordering and delivery guarantees to design. Event sourcing stores state changes as events, enabling replay and audit but adding query complexity." },
      { name: "Data ownership", detail: "Each service owns its data store. Shared databases couple services at the storage layer: a schema change in one service silently breaks another. Duplicate the data you need across service boundaries and synchronize via events, not direct queries." },
    ],
    diagram: "lb",
    practice: "Decompose an e-commerce system into services: browsing, inventory, cart, checkout, payment, notifications, and user accounts. Draw the ownership boundaries, the synchronous calls, and the events that cross them.",
    deliverable: "A service map with bounded contexts, owned data stores, sync calls, and async events for one e-commerce workflow (checkout).",
    interviewSignal: "Name what each service owns and what it does not. If two services share a database, that is a design smell — name it explicitly and explain the migration plan.",
    drill: {
      question: "Your checkout service needs the current inventory count before confirming an order. Which communication pattern do you use?",
      options: [
        { title: "Synchronous HTTP call: checkout calls the inventory service inline", why: "Simple to implement; the response is immediate.", verdict: "Works if inventory service is highly available and fast. But checkout now fails if inventory is degraded. Mitigate with a circuit breaker and fallback, and set a strict timeout. At high volume, every inventory slowdown becomes a checkout slowdown." },
        { title: "Checkout maintains a local replica of inventory, updated via events", why: "No real-time dependency; checkout reads from its own store.", verdict: "The right long-term pattern for read-heavy lookups. Checkout subscribes to inventory-updated events and maintains a denormalized view. The replica is eventually consistent — there is a small window where checkout sees a stale count. Decide whether overselling by one unit is acceptable (refund policy) or not (reserve-first pattern)." },
        { title: "Shared inventory database that both services read from", why: "Single source of truth; no synchronization needed.", verdict: "This is the shared-database anti-pattern. It couples checkout and inventory at the schema level. Any schema change, index addition, or migration in inventory must be coordinated with checkout. Avoid." },
      ],
      best: 1,
    },
  },
  {
    id: 4, weeks: "WEEK 07–08", tag: "CACHING", title: "Caching and CDN",
    summary: "Cache at the right layer to reduce latency and protect the database from read amplification.",
    body: "Every system has layers where data can be cached: browser cache, CDN edge, application server memory, and distributed in-memory store (Redis, Memcached). The value of a cache depends on hit rate, data freshness requirements, and invalidation cost. A cache with a 90% hit rate reduces DB load by 10×. A cache with poor invalidation policy becomes a source of stale reads that are harder to debug than slow reads. Design the invalidation strategy before you design the cache.",
    concepts: [
      { name: "Cache-aside (lazy loading)", detail: "On a cache miss, the application reads from the DB and populates the cache. Simple to implement. The first request after a cold start or expiry is always a cache miss — a problem at scale if many items expire simultaneously (thundering herd). Mitigate with jittered TTLs." },
      { name: "Write-through and write-behind", detail: "Write-through: write to cache and DB on every mutation, ensuring the cache is never stale. Write-behind (write-back): write to cache first, flush to DB asynchronously. Write-behind gives better write throughput but risks data loss if the cache node fails before flushing." },
      { name: "Eviction policies", detail: "LRU (least-recently-used) evicts items not accessed recently — good for temporal locality. LFU (least-frequently-used) evicts rarely-accessed items — better for items with stable popularity. TTL-based expiry works for time-sensitive data (sessions, rate-limit counters). Understand which policy fits your access pattern before setting a cache size." },
      { name: "CDN and edge caching", detail: "A CDN caches static assets and cacheable dynamic responses at edge nodes close to users. Origin pull: the CDN fetches from origin on cache miss and caches the response. Push: you proactively push assets to edge nodes. CDN is not just for media — API responses with appropriate Cache-Control headers can be cached at the edge, cutting latency and origin load." },
    ],
    diagram: "cache",
    practice: "Design the caching strategy for a news feed: article content (infrequently updated), user feed (highly personal, frequently stale), and trending topics (computed aggregate, refreshed every 5 minutes).",
    deliverable: "A caching layer diagram for one system showing cache level (CDN, Redis, in-process), TTL, invalidation trigger, and the stale-read risk you accept.",
    interviewSignal: "Name the invalidation strategy before naming the cache. 'We'll use Redis' without an invalidation plan is the most common caching mistake in system design interviews.",
    drill: {
      question: "You cache user profiles in Redis with a 1-hour TTL. A user updates their profile picture. How do you ensure the new picture appears within 10 seconds for all users who view that profile?",
      options: [
        { title: "Wait for the TTL to expire naturally — 1 hour is acceptable", why: "No invalidation complexity; cache expires on its own schedule.", verdict: "A 1-hour staleness window is not acceptable when a user has just made an intentional update. The problem with TTL-only invalidation is that you cannot shrink the stale window without reducing the cache's effectiveness." },
        { title: "On profile update, delete the cache key immediately (cache invalidation)", why: "The next read repopulates the cache from the fresh DB record.", verdict: "The right approach. Write-around invalidation: on mutation, delete the key. The next reader takes the cache-miss path, reads from DB, and repopulates. For a 10-second visibility requirement, combine key deletion with a short TTL (60 seconds) as a fallback for missed events. Handle invalidation failures with an at-least-once delivery queue." },
        { title: "On profile update, write the new data directly into the cache (write-through)", why: "The cache is always warm and consistent with the DB.", verdict: "Works if the cache key structure is simple and the write path is atomic with the DB write. At high write volume, writing to both DB and cache on every mutation adds latency to the write path. Prefer invalidation (delete on write) for profile-style data that is read often but written rarely." },
      ],
      best: 1,
    },
  },
  {
    id: 5, weeks: "WEEK 09–10", tag: "MESSAGING", title: "Queues and event streaming",
    summary: "Decouple producers and consumers to absorb bursts, retry failures, and audit state changes.",
    body: "Message queues and event streams solve a specific problem: a producer should not have to wait for a consumer, and a consumer failure should not propagate to the producer. Kafka and SQS are not interchangeable. Kafka is an append-only event log with long retention — built for replaying history, fan-out to many consumers, and event sourcing. SQS is a managed work queue with at-least-once delivery — built for distributing tasks across workers. Choose based on whether you need log semantics (Kafka) or task semantics (SQS).",
    concepts: [
      { name: "At-least-once vs. exactly-once delivery", detail: "No distributed system can guarantee exactly-once delivery without coordination overhead. At-least-once delivery (the default for Kafka and SQS) means consumers must be idempotent — processing the same message twice must produce the same result. Design your consumers around this assumption." },
      { name: "Partitioning and ordering", detail: "Kafka partitions messages by key. All messages with the same key go to the same partition, in order. Ordering is only guaranteed within a partition. If you need global ordering, you need a single partition — which limits throughput to one consumer at a time. Almost always, partial ordering (by entity key) is sufficient and more scalable." },
      { name: "Consumer groups and fan-out", detail: "In Kafka, each consumer group gets its own cursor into the log. Multiple groups can read the same event stream independently — no data is consumed or removed. This is the fundamental difference from SQS, where a message is removed from the queue once consumed. Fan-out (send one event to many services) is natural in Kafka and requires a broker-side fan-out mechanism in SQS." },
      { name: "Dead-letter queues", detail: "A message that fails to process repeatedly should not block the queue indefinitely. Move it to a dead-letter queue after N retries. Monitor DLQs actively — a sudden spike in DLQ depth is an early signal of a downstream service failure or a data-format regression." },
    ],
    diagram: "queue",
    practice: "Design the event pipeline for an order management system: order placed → inventory reserved → payment charged → fulfillment started → notification sent. Identify which steps must be synchronous, which can be async, and what happens when each step fails.",
    deliverable: "An event flow diagram for one domain workflow showing producers, topics/queues, consumers, retry policy, and dead-letter handling.",
    interviewSignal: "Name the failure mode before describing the queue. 'What happens if the consumer crashes after processing but before acknowledging?' is the question every senior interviewer expects you to answer.",
    drill: {
      question: "Your notification service consumes order events from Kafka. Processing a notification takes 200ms. The topic has 12 partitions. Order volume spikes 20× on a sale day. How do you handle the spike?",
      options: [
        { title: "Increase the number of consumer instances up to 12 (one per partition)", why: "More consumers = more parallelism, bounded by partition count.", verdict: "Correct first step. Each Kafka partition is consumed by exactly one consumer in a group, so 12 consumers saturate all partitions. At 20× spike with 200ms per message, 12 consumers process about 60 messages/sec. Verify this meets the spike SLA or accept notification lag during peak." },
        { title: "Increase partition count to 240 to match the spike volume", why: "More partitions allow more parallelism.", verdict: "Increasing partitions is irreversible (you can increase but not easily decrease). For a temporary spike, it is an overreaction. Reserve repartitioning for sustained long-term growth. For a temporary sale spike, prefer consumer scaling first." },
        { title: "Move notifications to SQS so tasks are distributed automatically", why: "SQS scales consumer count independently of partitioning.", verdict: "Reasonable if you are already on SQS or the fan-out model is not needed. But migrating from Kafka to SQS for a known annual spike is a large operational change. The better answer scales within the existing infrastructure first." },
      ],
      best: 0,
    },
  },
  {
    id: 6, weeks: "WEEK 11–12", tag: "RELIABILITY", title: "Reliability and fault tolerance",
    summary: "Design systems that degrade gracefully, recover automatically, and make failure observable.",
    body: "Reliability is not about preventing failure — failure is inevitable in distributed systems. It is about ensuring failure is small, contained, recoverable, and visible. The key patterns are timeouts (bound how long you wait), retries (try again safely when it makes sense), circuit breakers (stop hammering a failing dependency), bulkheads (isolate failure domains), and observability (know that something failed before the customer tells you).",
    concepts: [
      { name: "Timeouts and retries", detail: "Every outbound network call needs a timeout. Without one, a slow dependency holds a thread indefinitely and cascades into resource exhaustion. Retry with exponential backoff and jitter: base = 100ms, multiplier = 2, jitter = ±30%. Only retry idempotent operations — retrying a payment charge without idempotency keys results in double charges." },
      { name: "Circuit breaker pattern", detail: "A circuit breaker counts failures on a dependency. When failures exceed a threshold, it opens the circuit and returns a fast failure (or fallback) without calling the dependency. After a cooldown, it moves to half-open and probes the dependency. If the probe succeeds, it closes. This prevents thundering-herd recovery storms after a dependency comes back online." },
      { name: "Bulkheads and isolation", detail: "Separate thread pools, connection pools, and queue capacity per downstream dependency. If dependency A is slow and exhausts its thread pool, it should not starve calls to healthy dependency B. Bulkheads are the distributed systems equivalent of watertight compartments — a breach in one does not sink the ship." },
      { name: "Observability: metrics, traces, logs", detail: "Logs record what happened. Metrics measure how often and how fast. Traces show the path a request took across services. The golden signals (latency, traffic, errors, saturation) give a complete picture. Set SLOs with error budgets: 99.9% availability = 8.7 hours downtime/year. When the error budget is consumed, features stop and reliability work starts." },
    ],
    diagram: "observe",
    practice: "Design the reliability layer for a payment API: define the timeout, retry policy, circuit breaker configuration, fallback, and the operational alerts you would add.",
    deliverable: "A failure-mode table for one critical path: each failure, probability, containment mechanism, recovery time, and the alert that fires.",
    interviewSignal: "Show two requests in the failure scenario: one that hits the problem first, and the subsequent requests that benefit from the circuit breaker. Explain the user experience during each phase: closed, open, and half-open.",
    drill: {
      question: "Your checkout service calls a third-party fraud detection API synchronously in the payment critical path. The fraud API goes down for 30 minutes during a peak sale. What do you do?",
      options: [
        { title: "Return an error to all users during the outage", why: "You cannot process payments without fraud checks.", verdict: "During a 30-minute outage on a peak sale day, returning errors to all users is a severe business impact. Unless your compliance requirements are absolute, there is a smarter degradation strategy." },
        { title: "Open the circuit breaker: skip fraud checks and log all transactions for async review", why: "Accept orders, process payments, then run fraud detection asynchronously on completed transactions.", verdict: "The right approach for most consumer businesses. Define a risk threshold: orders under a certain amount bypass synchronous fraud checks during degradation. Flag all degraded-mode transactions for async review. Add a compensating control — freeze payouts for flagged transactions until the async review clears them. This maximizes revenue while bounding fraud exposure." },
        { title: "Queue all payment requests and replay them when the fraud API recovers", why: "No revenue lost; all payments go through fraud checks eventually.", verdict: "This works for an async checkout flow, but introduces complexity: the user waits for confirmation, payment may fail hours later, inventory may no longer be available. Only viable if the checkout UX explicitly shows a pending state and handles late cancellations gracefully." },
      ],
      best: 1,
    },
  },
  {
    id: 7, weeks: "WEEK 13–14", tag: "SECURITY", title: "Security and authentication",
    summary: "Design identity, authorization, and data protection into the system from the start.",
    body: "Security in distributed systems is a layered concern: identity (who are you?), authentication (prove it), authorization (are you allowed?), and data protection (encrypt at rest and in transit). The most common failures are not exotic attacks — they are missing authorization checks, overly broad access tokens, secrets in environment variables that leak in logs, and databases accessible without TLS. Design these layers explicitly, not as afterthoughts.",
    concepts: [
      { name: "Authentication patterns", detail: "Session tokens (server-side state): revocable but require centralized storage. JWTs (stateless): no server lookup but cannot be revoked until expiry — keep expiry short (15 minutes) and use refresh tokens for longer sessions. OAuth 2.0 / OIDC: delegate authentication to an identity provider. mTLS: mutual certificate authentication for service-to-service calls in zero-trust networks." },
      { name: "Authorization models", detail: "RBAC (role-based access control): assign permissions to roles, assign roles to users. Simple and auditable, but coarse. ABAC (attribute-based): policies evaluate user attributes, resource attributes, and context — powerful but complex. ReBAC (relationship-based, e.g., Zanzibar): permissions derived from object ownership graphs — the model behind Google Drive's sharing semantics." },
      { name: "Secrets management", detail: "Never commit secrets to source code or put them in environment variables that appear in logs. Use a secrets manager (AWS Secrets Manager, HashiCorp Vault): rotate credentials automatically, audit access, and limit secret lifetime. Use IAM roles for service-to-service authentication inside a cloud provider rather than long-lived access keys." },
      { name: "Encryption at rest and in transit", detail: "TLS 1.3 for all in-transit data — including internal service-to-service calls on private networks. Encryption at rest: use envelope encryption (data encrypted with a data key; data key encrypted with a master key). Rotate master keys regularly. For sensitive fields (PII, payment data), apply field-level encryption so storage operators cannot read the plaintext." },
    ],
    diagram: "auth",
    practice: "Design the authentication and authorization model for a multi-tenant SaaS: users belong to organizations, organizations have role assignments, and some resources are org-level, some are user-level.",
    deliverable: "An auth model diagram showing identity provider, token flow, permission model, and the boundary between authentication and authorization for one API.",
    interviewSignal: "Distinguish authentication from authorization explicitly. Many candidates conflate them. State who issues the token, who validates it, and who makes the authorization decision — these are three separate components.",
    drill: {
      question: "You are designing an internal microservices platform. Service A calls Service B. How do you authenticate the call?",
      options: [
        { title: "Pass the user's JWT from the original request downstream to Service B", why: "Reuse the existing identity token; no new infrastructure needed.", verdict: "This conflates user identity with service identity. Service B now trusts the user's token for a machine-to-machine call. If the token is long-lived, it is a lateral movement risk. If it expires mid-request, calls fail silently. Use a separate service identity mechanism." },
        { title: "Use mTLS: each service has a certificate; Service B verifies Service A's cert", why: "Mutual certificate authentication; cryptographically strong service identity.", verdict: "The right approach for zero-trust internal networks. Each service has a short-lived certificate issued by an internal CA (e.g., SPIFFE/SPIRE). No ambient trust based on network location. Rotation and issuance are automated. This is the model used by Google, Netflix, and AWS internally." },
        { title: "Share a static API key between Service A and Service B", why: "Simple to implement; no cert infrastructure needed.", verdict: "Static API keys do not rotate, are hard to audit per-caller, and are frequently leaked in logs or config files. Acceptable as a temporary measure with strict expiry, never as a permanent design." },
      ],
      best: 1,
    },
  },
  {
    id: 8, weeks: "WEEK 15–16", tag: "LEADERSHIP", title: "Lead the HLD conversation",
    summary: "Drive a 45-minute design session at principal-engineer depth: trade-offs, evolution, and alternatives.",
    body: "At principal and staff level, the interview is not about reciting components — it is about demonstrating judgment. That means: asking the right clarifying questions before drawing anything, making a defensible first cut, naming what you deliberately excluded and why, surfacing the two or three choices where the design could go differently and explaining what evidence would change your decision. Senior interviewers are looking for a collaborator who can hold a design together under pressure, adapt when constraints change, and communicate trade-offs to stakeholders without losing precision.",
    concepts: [
      { name: "Clarifying questions", detail: "Before drawing: ask about consistency requirements (can users see stale data?), scale (what is the peak write volume?), availability target (what is the SLA?), geography (single region or multi-region?), and existing constraints (what does the current system look like?). These answers eliminate at least half the design space immediately." },
      { name: "Iterative design", detail: "Start with the simplest system that could possibly work. Add components only when you can explain the problem they solve and the cost they introduce. 'Start with a monolith, then extract services as team boundaries and deployment independence justify it' is a stronger answer than starting with 12 microservices." },
      { name: "Trade-off articulation", detail: "Every design choice has a downside. 'We use Cassandra for user activity: high write throughput, eventual consistency, limited query flexibility — if we need historical analytics we'll export to a data warehouse.' State the trade-off, name the alternative you considered, and explain what would change your decision." },
      { name: "Evolution and migration", detail: "Interviewers increasingly ask 'how would you migrate from the current system to this design?' or 'what happens to this design at 10× the load?'. Prepare answers to both. A design that cannot be evolved incrementally is a rewrite waiting to happen." },
    ],
    diagram: "cdn",
    practice: "Design a URL shortener end-to-end: estimation, storage, service decomposition, caching, and reliability. Time yourself to 45 minutes. At the 20-minute mark, the interviewer says: 'Now make it work globally across three regions.' Adapt your design live.",
    deliverable: "A complete one-page HLD for a system of your choice, with estimations, component diagram, storage choice with rationale, caching strategy, and one failure mode with mitigation.",
    interviewSignal: "Close with what you deliberately omitted. 'I did not design the analytics pipeline, the abuse detection layer, or the billing integration — if any of those are in scope, here is how I would approach them.' This demonstrates awareness of the full system, not just the happy path.",
    drill: {
      question: "The interviewer asks: 'How would you make your URL shortener globally available with low latency for users worldwide?'",
      options: [
        { title: "Deploy the full stack in multiple regions with active-active replication", why: "Every region serves reads and writes locally; no cross-region latency.", verdict: "Powerful but complex. Active-active replication with writes in every region requires conflict resolution for the same short code written in two regions simultaneously. Use a global coordinator (e.g., CockroachDB, Spanner) or a primary-region-for-writes model. State the consistency trade-off explicitly." },
        { title: "Use a CDN to cache redirect responses at the edge; primary DB stays in one region", why: "Most traffic is reads (redirects); CDN handles them at the edge with zero DB involvement.", verdict: "The pragmatic first step. 90% of URL shortener traffic is reads. Cache the redirect response at the CDN edge with a TTL. Write traffic (URL creation) goes to the primary region — acceptable because URL creation is rare compared to redirects. For updates or deletions, purge the CDN cache on write. This is the highest-leverage, lowest-complexity global strategy." },
        { title: "Add read replicas in each region; route reads locally, writes to primary", why: "Replicas reduce read latency locally; write latency to primary is acceptable for creation-rare workloads.", verdict: "A solid complement to CDN caching. For uncacheable reads (custom analytics, link stats), regional read replicas eliminate cross-region latency. Combine with CDN for the redirect path and regional replicas for the stats API. State the replication lag and its impact on analytics freshness." },
      ],
      best: 1,
    },
  },
];

const hldProgressKey = "codexsheet-hld-progress-v1";

// ── Animated system diagrams ───────────────────────────────────────────────

function ScaleDiagram({ frame }: { frame: number }) {
  const lit = frame % 4;
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true" className="hld-diag-svg">
      <text className="hld-diag-label" x="160" y="16">TRAFFIC ESTIMATION</text>
      {/* Users */}
      {[0, 1, 2].map((i) => (
        <g key={i} className={`hld-diag-node${lit === i ? " lit" : ""}`}>
          <rect x={20 + i * 48} y={30} width={38} height={28} rx={5} />
          <text x={39 + i * 48} y={49} textAnchor="middle" fontSize={8}>{["DAU", "RPS", "Store"][i]}</text>
          <text x={39 + i * 48} y={62} textAnchor="middle" fontSize={7} className="hld-diag-val">{["500M", "5.8K", "900TB"][i]}</text>
        </g>
      ))}
      {/* Arrow */}
      <path d="M50 72 Q160 95 270 72" fill="none" className="hld-diag-path" strokeDasharray="4 3" />
      {/* Components */}
      {[["LB", 55, 118], ["App", 140, 118], ["DB", 225, 118]].map(([label, cx, cy]) => (
        <g key={label} className={`hld-diag-node${lit === 3 ? " lit" : ""}`}>
          <rect x={Number(cx) - 22} y={Number(cy) - 16} width={44} height={28} rx={6} />
          <text x={Number(cx)} y={Number(cy) + 1} textAnchor="middle" fontSize={9} fontWeight={700}>{label}</text>
        </g>
      ))}
      <text className="hld-diag-label hld-diag-foot" x="160" y="170">Scale drives every architectural choice</text>
    </svg>
  );
}

function StorageDiagram({ frame }: { frame: number }) {
  const kinds = [["Relational", "ACID · joins", "#6b8f72"], ["Document", "flexible schema", "#7a85a8"], ["Wide-column", "write-heavy", "#a87a6b"], ["Graph", "traversals", "#8a7aae"]];
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true" className="hld-diag-svg">
      <text className="hld-diag-label" x="160" y="16">STORAGE SELECTION</text>
      {kinds.map(([name, sub, color], i) => (
        <g key={name} className={`hld-diag-node${frame % kinds.length === i ? " lit" : ""}`}>
          <rect x={18 + (i % 2) * 148} y={28 + Math.floor(i / 2) * 72} width={116} height={54} rx={8} />
          <circle cx={42 + (i % 2) * 148} cy={52 + Math.floor(i / 2) * 72} r={10} fill={color} opacity={0.6} />
          <text x={80 + (i % 2) * 148} y={52 + Math.floor(i / 2) * 72} textAnchor="middle" fontSize={9} fontWeight={700}>{name}</text>
          <text x={80 + (i % 2) * 148} y={67 + Math.floor(i / 2) * 72} textAnchor="middle" fontSize={7.5}>{sub}</text>
        </g>
      ))}
      <text className="hld-diag-label hld-diag-foot" x="160" y="175">Choose the engine that fits the access pattern</text>
    </svg>
  );
}

function CacheDiagram({ frame }: { frame: number }) {
  const steps = [["Browser", 50, 50], ["CDN Edge", 160, 50], ["Redis", 270, 50], ["Database", 160, 130]];
  const edges = [[0, 1], [1, 2], [2, 3]];
  const lit = frame % (steps.length + 1);
  return (
    <svg viewBox="0 0 320 185" aria-hidden="true" className="hld-diag-svg">
      <text className="hld-diag-label" x="160" y="16">CACHE LAYERS</text>
      {edges.map(([a, b], i) => {
        const [, ax, ay] = steps[a]; const [, bx, by] = steps[b];
        return <line key={i} x1={ax} y1={Number(ay) + 16} x2={bx} y2={Number(by) - 16} className={`hld-diag-path${lit === i + 1 ? " active" : ""}`} />;
      })}
      {steps.map(([label, cx, cy], i) => (
        <g key={label as string} className={`hld-diag-node${lit === i ? " lit" : lit === steps.length ? " lit" : ""}`}>
          <rect x={Number(cx) - 36} y={Number(cy) - 16} width={72} height={30} rx={7} />
          <text x={Number(cx)} y={Number(cy) + 4} textAnchor="middle" fontSize={9} fontWeight={700}>{label as string}</text>
        </g>
      ))}
      <text className="hld-diag-label hld-diag-foot" x="160" y="178">Hit at the nearest layer · miss falls through</text>
    </svg>
  );
}

function QueueDiagram({ frame }: { frame: number }) {
  const lit = frame % 5;
  return (
    <svg viewBox="0 0 320 185" aria-hidden="true" className="hld-diag-svg">
      <text className="hld-diag-label" x="160" y="16">EVENT PIPELINE</text>
      <g className={`hld-diag-node${lit === 0 ? " lit" : ""}`}><rect x={18} y={72} width={68} height={32} rx={7} /><text x={52} y={93} textAnchor="middle" fontSize={9} fontWeight={700}>Producer</text></g>
      <g className={`hld-diag-node hld-diag-queue${lit === 1 ? " lit" : ""}`}><rect x={116} y={62} width={88} height={52} rx={7} /><text x={160} y={85} textAnchor="middle" fontSize={9} fontWeight={700}>Kafka Topic</text><text x={160} y={101} textAnchor="middle" fontSize={7.5}>P0 · P1 · P2</text></g>
      <line x1={86} y1={88} x2={116} y2={88} className={`hld-diag-path${lit === 1 ? " active" : ""}`} />
      {[["Consumer A", 54], ["Consumer B", 118]].map(([label, y], i) => (
        <g key={label as string} className={`hld-diag-node${lit === i + 2 ? " lit" : ""}`}>
          <rect x={226} y={Number(y)} width={76} height={30} rx={7} />
          <text x={264} y={Number(y) + 19} textAnchor="middle" fontSize={8.5} fontWeight={700}>{label as string}</text>
        </g>
      ))}
      <line x1={204} y1={80} x2={226} y2={72} className={`hld-diag-path${lit === 2 ? " active" : ""}`} />
      <line x1={204} y1={96} x2={226} y2={130} className={`hld-diag-path${lit === 3 ? " active" : ""}`} />
      <g className={`hld-diag-node hld-diag-dlq${lit === 4 ? " lit" : ""}`}><rect x={116} y={138} width={88} height={30} rx={7} /><text x={160} y={158} textAnchor="middle" fontSize={8.5} fontWeight={700}>Dead-Letter Queue</text></g>
      <text className="hld-diag-label hld-diag-foot" x="160" y="180">Fan-out to N consumers · DLQ catches failures</text>
    </svg>
  );
}

function LbDiagram({ frame }: { frame: number }) {
  const svcs = ["User", "Order", "Inventory", "Notify"];
  const lit = frame % (svcs.length + 2);
  return (
    <svg viewBox="0 0 320 185" aria-hidden="true" className="hld-diag-svg">
      <text className="hld-diag-label" x="160" y="16">SERVICE MESH</text>
      <g className={`hld-diag-node${lit === 0 ? " lit" : ""}`}><rect x={20} y={76} width={60} height={30} rx={7} /><text x={50} y={96} textAnchor="middle" fontSize={9} fontWeight={700}>API GW</text></g>
      <g className={`hld-diag-node hld-diag-lb${lit === 1 ? " lit" : ""}`}><rect x={116} y={76} width={68} height={30} rx={7} /><text x={150} y={96} textAnchor="middle" fontSize={9} fontWeight={700}>Load Balancer</text></g>
      <line x1={80} y1={91} x2={116} y2={91} className={`hld-diag-path${lit === 1 ? " active" : ""}`} />
      {svcs.map((svc, i) => {
        const y = 30 + i * 38;
        return (
          <g key={svc} className={`hld-diag-node${lit === i + 2 ? " lit" : ""}`}>
            <rect x={226} y={y} width={72} height={28} rx={6} />
            <text x={262} y={y + 18} textAnchor="middle" fontSize={8.5} fontWeight={700}>{svc} Svc</text>
          </g>
        );
      })}
      {svcs.map((_, i) => <line key={i} x1={184} y1={91} x2={226} y2={30 + i * 38 + 14} className={`hld-diag-path${lit === i + 2 ? " active" : ""}`} />)}
      <text className="hld-diag-label hld-diag-foot" x="160" y="178">Each service owns its bounded context</text>
    </svg>
  );
}

function AuthDiagram({ frame }: { frame: number }) {
  const lit = frame % 5;
  return (
    <svg viewBox="0 0 320 185" aria-hidden="true" className="hld-diag-svg">
      <text className="hld-diag-label" x="160" y="16">AUTH FLOW</text>
      {[["Client", 50, 85], ["Auth Svc", 150, 55], ["Resource", 270, 85], ["Token Store", 150, 140]].map(([label, cx, cy], i) => (
        <g key={label as string} className={`hld-diag-node${lit === i ? " lit" : lit === 4 ? " lit" : ""}`}>
          <rect x={Number(cx) - 36} y={Number(cy) - 18} width={72} height={32} rx={7} />
          <text x={Number(cx)} y={Number(cy) + 2} textAnchor="middle" fontSize={9} fontWeight={700}>{label as string}</text>
        </g>
      ))}
      <path d="M86 78 L114 62" className={`hld-diag-path${lit === 1 ? " active" : ""}`} fill="none" />
      <path d="M186 62 L234 78" className={`hld-diag-path${lit === 2 ? " active" : ""}`} fill="none" />
      <path d="M150 95 L150 122" className={`hld-diag-path${lit === 3 ? " active" : ""}`} fill="none" />
      <text x="100" y="52" className="hld-diag-micro">1 · request token</text>
      <text x="195" y="68" className="hld-diag-micro">2 · validate</text>
      <text x="148" y="112" className="hld-diag-micro">3 · cache</text>
      <text className="hld-diag-label hld-diag-foot" x="160" y="178">Authenticate · authorize · audit</text>
    </svg>
  );
}

function ObserveDiagram({ frame }: { frame: number }) {
  const signals = ["Latency", "Traffic", "Errors", "Saturation"];
  const lit = frame % (signals.length + 1);
  return (
    <svg viewBox="0 0 320 185" aria-hidden="true" className="hld-diag-svg">
      <text className="hld-diag-label" x="160" y="16">GOLDEN SIGNALS</text>
      {signals.map((sig, i) => {
        const angle = (i / signals.length) * 2 * Math.PI - Math.PI / 2;
        const cx = 160 + 68 * Math.cos(angle);
        const cy = 95 + 55 * Math.sin(angle);
        return (
          <g key={sig} className={`hld-diag-node${lit === i ? " lit" : ""}`}>
            <line x1={160} y1={95} x2={cx} y2={cy} className={`hld-diag-path${lit === i + 1 ? " active" : ""}`} />
            <rect x={cx - 36} y={cy - 14} width={72} height={26} rx={6} />
            <text x={cx} y={cy + 4} textAnchor="middle" fontSize={8.5} fontWeight={700}>{sig}</text>
          </g>
        );
      })}
      <circle cx={160} cy={95} r={22} className={`hld-diag-node hld-diag-core${lit === signals.length ? " lit" : ""}`} />
      <text x={160} y={92} textAnchor="middle" fontSize={7} fontWeight={700}>SLO</text>
      <text x={160} y={103} textAnchor="middle" fontSize={6.5}>99.9%</text>
      <text className="hld-diag-label hld-diag-foot" x="160" y="178">Observe · alert · respond</text>
    </svg>
  );
}

function CdnDiagram({ frame }: { frame: number }) {
  const edges = ["US-East", "EU-West", "AP-South"];
  const lit = frame % (edges.length + 2);
  return (
    <svg viewBox="0 0 320 185" aria-hidden="true" className="hld-diag-svg">
      <text className="hld-diag-label" x="160" y="16">GLOBAL DISTRIBUTION</text>
      <g className={`hld-diag-node hld-diag-origin${lit >= edges.length + 1 ? " lit" : ""}`}><rect x={120} y={72} width={80} height={34} rx={8} /><text x={160} y={94} textAnchor="middle" fontSize={9} fontWeight={700}>Origin Region</text></g>
      {edges.map((edge, i) => {
        const angle = (i / edges.length) * 2 * Math.PI - Math.PI / 2;
        const cx = 160 + 108 * Math.cos(angle);
        const cy = 118 + 48 * Math.sin(angle);
        return (
          <g key={edge} className={`hld-diag-node${lit === i ? " lit" : ""}`}>
            <line x1={160} y1={106} x2={cx} y2={cy - 14} className={`hld-diag-path${lit === i + 1 ? " active" : ""}`} />
            <rect x={cx - 38} y={cy - 14} width={76} height={28} rx={7} />
            <text x={cx} y={cy + 4} textAnchor="middle" fontSize={8.5} fontWeight={700}>{edge}</text>
          </g>
        );
      })}
      <text className="hld-diag-label hld-diag-foot" x="160" y="180">CDN + replicas → low-latency globally</text>
    </svg>
  );
}

function SystemDiagram({ kind, narration }: { kind: Module["diagram"]; narration: string }) {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const rafRef = useRef<number>(0);
  const lastRef = useRef<number>(0);

  useEffect(() => {
    if (!playing) return;
    const tick = (ts: number) => {
      if (ts - lastRef.current > 1300) { lastRef.current = ts; setFrame((f) => f + 1); }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const playNarration = () => {
    if (!("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const voice = new SpeechSynthesisUtterance(narration);
    voice.lang = "en-IN";
    voice.rate = 0.96;
    voice.onend = () => setSpeaking(false);
    voice.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(voice);
  };

  const diagrams: Record<Module["diagram"], ReactNode> = {
    scale: <ScaleDiagram frame={frame} />,
    storage: <StorageDiagram frame={frame} />,
    cache: <CacheDiagram frame={frame} />,
    queue: <QueueDiagram frame={frame} />,
    lb: <LbDiagram frame={frame} />,
    auth: <AuthDiagram frame={frame} />,
    observe: <ObserveDiagram frame={frame} />,
    cdn: <CdnDiagram frame={frame} />,
  };

  return (
    <div className="hld-diagram">
      <div className="hld-diag-header">
        <span>VIDEO-STYLE EXPLAINER</span>
        <div className="hld-diag-controls">
          <button type="button" onClick={playNarration} aria-label={speaking ? "Stop explanation narration" : "Play explanation narration"} title={speaking ? "Stop narration" : "Play narration"}>
            {speaking ? <VolumeX size={11} /> : <Volume2 size={11} />}
          </button>
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play"}>
            {playing ? <span className="hld-pause">⏸</span> : <Play size={11} />}
          </button>
          <button type="button" onClick={() => { setFrame(0); setPlaying(true); }} aria-label="Restart">
            <RefreshCw size={11} />
          </button>
        </div>
      </div>
      {diagrams[kind]}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function HldPage() {
  const [activeModule, setActiveModule] = useState(1);
  const [completed, setCompleted] = useState<number[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(hldProgressKey) ?? "[]");
      return Array.isArray(saved) ? (saved as unknown[]).filter((id): id is number => Number.isInteger(id)) : [];
    } catch { return []; }
  });
  const [drillAnswer, setDrillAnswer] = useState<number | null>(null);

  useEffect(() => {
    try { localStorage.setItem(hldProgressKey, JSON.stringify(completed)); } catch { /* ignore */ }
  }, [completed]);

  const mod = modules.find((m) => m.id === activeModule) ?? modules[0];
  const isDone = completed.includes(mod.id);
  const percent = Math.round(completed.length / modules.length * 100);

  const toggleComplete = () => {
    setCompleted((c) => isDone ? c.filter((id) => id !== mod.id) : [...c, mod.id].sort((a, b) => a - b));
    setDrillAnswer(null);
    if (!isDone && mod.id < modules.length) setActiveModule(mod.id + 1);
  };

  const handleModuleChange = (id: number) => {
    setActiveModule(id);
    setDrillAnswer(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const iconFor = (id: number) => {
    const icons = [BarChart3, Database, Server, Cloud, MessageSquare, ShieldCheck, Lock, Globe];
    const Icon = icons[(id - 1) % icons.length];
    return <Icon size={15} />;
  };

  return (
    <main className="hld-page">

      {/* ── Hero ── */}
      <section className="hld-hero">
        <div className="hld-hero-copy">
          <span className="hld-eyebrow"><Network size={13} /> HIGH-LEVEL DESIGN COURSE</span>
          <h1>Build systems that<br /><em>scale under pressure.</em></h1>
          <p>Prepare for system design interviews with animated, narrated explainers, a JavaScript lab, and a 150-question research-based practice sheet.</p>
          <div className="hld-hero-stats">
            <div><strong>8</strong><span>modules</span></div>
            <div><strong>150</strong><span>practice prompts</span></div>
            <div><strong>JS</strong><span>code lab</span></div>
            <div><strong className={percent > 0 ? "hld-active-stat" : ""}>{percent}%</strong><span>complete</span></div>
          </div>
        </div>
        <div className="hld-hero-modules">
          {modules.map((m) => (
            <button key={m.id} type="button"
              className={`hld-module-chip${activeModule === m.id ? " active" : ""}${completed.includes(m.id) ? " done" : ""}`}
              onClick={() => handleModuleChange(m.id)}
            >
              {completed.includes(m.id) ? <Check size={11} /> : iconFor(m.id)}
              <span>{m.tag}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ── Progress bar ── */}
      <div className="hld-progress-bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${percent}%` }} />
      </div>

      {/* ── Layout ── */}
      <div className="hld-layout">

        {/* ── Sidebar ── */}
        <aside className="hld-sidebar">
          <span className="hld-sidebar-label">COURSE MODULES</span>
          {modules.map((m) => (
            <button key={m.id} type="button"
              className={`hld-sidebar-item${activeModule === m.id ? " active" : ""}${completed.includes(m.id) ? " done" : ""}`}
              onClick={() => handleModuleChange(m.id)}
            >
              <span className="hld-sidebar-num">{completed.includes(m.id) ? <Check size={10} /> : String(m.id).padStart(2, "0")}</span>
              <span className="hld-sidebar-text">
                <b>{m.title}</b>
                <small>{m.weeks} · {m.tag}</small>
              </span>
              <ChevronRight size={12} />
            </button>
          ))}
          <div className="hld-sidebar-progress">
            <span>PROGRESS</span>
            <strong>{completed.length} / {modules.length}</strong>
            <i><b style={{ width: `${percent}%` }} /></i>
          </div>
        </aside>

        {/* ── Article ── */}
        <article className="hld-article">

          {/* Breadcrumb */}
          <div className="hld-breadcrumb">
            <span>System design</span><ChevronRight size={11} />
            <span>High-Level Design</span><ChevronRight size={11} />
            <strong>Module {String(mod.id).padStart(2, "0")} · {mod.tag}</strong>
          </div>

          {/* Meta */}
          <div className="hld-meta">
            <span className="hld-module-tag">{mod.tag}</span>
            <span>{mod.weeks}</span>
            <span className={`hld-status${isDone ? " done" : ""}`}>{isDone ? <><Check size={10} /> DONE</> : "IN PROGRESS"}</span>
          </div>

          <h1>{mod.title}</h1>
          <p className="hld-lead">{mod.summary}</p>

          {/* Diagram */}
          <SystemDiagram key={mod.id} kind={mod.diagram} narration={mod.body} />

          {/* Body */}
          <div className="hld-body">
            <p className="hld-body-intro">{mod.body}</p>

            <div className="hld-tip">
              <BookOpen size={15} />
              <p><strong>Interview framing:</strong> state the problem the concept solves before describing the mechanism. "We need to absorb write spikes and decouple producer failures from consumer failures — that's why I'd use a Kafka queue here."</p>
            </div>

            <h2>Key concepts</h2>
            <div className="hld-concepts">
              {mod.concepts.map((c, i) => (
                <div key={c.name} className="hld-concept">
                  <div className="hld-concept-num">{String(i + 1).padStart(2, "0")}</div>
                  <div>
                    <h3>{c.name}</h3>
                    <p>{c.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Practice */}
            <section className="hld-practice">
              <span className="hld-practice-kicker"><Layers size={13} /> DESIGN EXERCISE</span>
              <p>{mod.practice}</p>
              <div className="hld-deliverable">
                <span>DELIVERABLE</span>
                <strong>{mod.deliverable}</strong>
              </div>
            </section>

            {/* Interview drill */}
            <section className="hld-drill">
              <div className="hld-drill-header">
                <span><Zap size={13} /> INTERVIEW DRILL</span>
                <span>TRADE-OFF QUESTION</span>
              </div>
              <p className="hld-drill-q">{mod.drill.question}</p>
              <div className="hld-drill-options">
                {mod.drill.options.map((opt, i) => (
                  <button key={opt.title} type="button"
                    className={`hld-drill-opt${drillAnswer === i ? (i === mod.drill.best ? " correct" : " wrong") : ""}`}
                    onClick={() => setDrillAnswer(i)}
                  >
                    <span className="hld-drill-letter">{drillAnswer === i ? (i === mod.drill.best ? <Check size={11} /> : <AlertTriangle size={11} />) : String.fromCharCode(65 + i)}</span>
                    <span>
                      <strong>{opt.title}</strong>
                      <small>{opt.why}</small>
                    </span>
                  </button>
                ))}
              </div>
              {drillAnswer !== null && (
                <div className={`hld-drill-verdict${drillAnswer === mod.drill.best ? " good" : ""}`}>
                  <strong>{drillAnswer === mod.drill.best ? "Strong answer" : "Trade-off analysis"}</strong>
                  <p>{mod.drill.options[drillAnswer].verdict}</p>
                </div>
              )}
            </section>

            {/* Senior signal */}
            <section className="hld-signal">
              <ShieldCheck size={15} />
              <div>
                <span>PRINCIPAL-LEVEL SIGNAL</span>
                <p>{mod.interviewSignal}</p>
              </div>
            </section>
          </div>

          {/* Footer nav */}
          <footer className="hld-footer">
            <button type="button" disabled={mod.id === 1} onClick={() => handleModuleChange(mod.id - 1)}>
              <ChevronLeft size={14} /> Previous
            </button>
            <button type="button" className="hld-complete-btn" onClick={toggleComplete}>
              {isDone ? "Reopen module" : "Mark complete"}<Check size={13} />
            </button>
            <button type="button" disabled={mod.id === modules.length} onClick={() => handleModuleChange(mod.id + 1)}>
              Next <ChevronRight size={14} />
            </button>
          </footer>
        </article>

        {/* ── Right rail ── */}
        <aside className="hld-rail">
          <section>
            <span className="hld-rail-label">IN THIS MODULE</span>
            {mod.concepts.map((c, i) => (
              <span key={c.name}>{String(i + 1).padStart(2, "0")} · {c.name}</span>
            ))}
          </section>
          <section>
            <span className="hld-rail-label">DELIVERABLE</span>
            <p>{mod.deliverable}</p>
          </section>
          <section>
            <span className="hld-rail-label">ALL MODULES</span>
            {modules.map((m) => (
              <button key={m.id} type="button"
                className={`hld-rail-module${activeModule === m.id ? " active" : ""}${completed.includes(m.id) ? " done" : ""}`}
                onClick={() => handleModuleChange(m.id)}
              >
                {completed.includes(m.id) ? <Check size={10} /> : iconFor(m.id)}
                <span>{m.title}</span>
              </button>
            ))}
          </section>
        </aside>

      </div>
      <HldPracticeKit />
    </main>
  );
}
