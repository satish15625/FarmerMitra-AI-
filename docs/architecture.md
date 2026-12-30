# Architecture

FarmerMitra begins as a modular monolith: one FastAPI deployment, explicit domain modules and PostgreSQL as the source of truth.

## Request path
1. Client calls the versioned REST API.
2. JWT authentication resolves the user UUID.
3. Pydantic validates request and response payloads.
4. Application logic scopes farmer-owned records to the authenticated user.
5. SQLAlchemy persists data in PostgreSQL.

## Planned AI workflow (Phase 2+)
```text
Farmer question -> authenticate + load farm context -> classify intent
 -> call allow-listed domain tool -> retrieve reviewed knowledge (RAG)
 -> compose answer with citations/freshness -> safety and confidence check
 -> respond, clarify, or refer to a qualified local expert
```

LangGraph agents must call bounded application services. Never expose raw SQL or unrestricted ORM access to an LLM.

## Data domains
- Identity: users, farmer_profiles
- Operations: farms, crops, crop_cycles, farm_activities, expense_records
- Intelligence (planned): weather_records, market_prices, crop_images, disease_analyses
- Conversation and knowledge (planned): chat_sessions, chat_messages, knowledge_documents, knowledge_chunks

## Security
- JWT subject is the user UUID.
- Every farm lookup includes both farm ID and owner ID.
- Passwords are stored as one-way hashes.
- Secrets come from environment variables.
- Production requires TLS, managed secrets, rate limits, migrations and backups.
- AI outputs require source/freshness metadata; high-risk uncertainty is escalated.
