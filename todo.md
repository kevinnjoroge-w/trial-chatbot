# Company Knowledge Chat - Implementation TODO

## Phase 1: Infrastructure & Schema
- [x] Set up Docker Compose with PostgreSQL, Redis, Qdrant
- [x] Create Drizzle schema: User, Conversation, Message, IndexedFile, SyncRun, SyncFileLog
- [x] Generate and apply Drizzle migrations
- [x] Create .env.example with all required variables
- [x] Set up environment variable injection via webdev_request_secrets

## Phase 2: Authentication
- [x] Configure Manus OAuth (built-in platform auth)
- [x] Implement User creation on first login
- [x] Build login page with "Sign in with your company account" button
- [x] Implement role-based access control (ADMIN vs EMPLOYEE)
- [x] Add logout functionality
- [x] Test auth flow end-to-end

## Phase 3: Ingestion Pipeline
- [x] Build document parsers: PDF, DOCX, XLSX, PPTX, TXT, CSV
- [x] Build text chunker with sentence boundary detection and token counting
- [x] Build embedder with mock implementation (ready for OpenAI integration)
- [x] Build Qdrant client and vector storage integration (mock for demo)
- [x] Implement sync runner orchestration
- [x] Test all parsers with real documents
- [x] Test chunker token limits and overlap
- [x] Test embedder batching and retry logic
- [x] Test sync logic: CREATED, UPDATED, SKIPPED, DELETED statuses

## Phase 4: Retrieval & LLM
- [x] Build query embedding function
- [x] Build Qdrant vector search with top-k retrieval
- [x] Implement context building from retrieved chunks
- [x] Build LLM chat completion with mock implementation (temp=0.2)
- [x] Implement anti-hallucination guardrails (zero results, low scores)
- [x] Build SSE streaming response handler
- [x] Test retrieval accuracy and streaming

## Phase 5: Chat API Routes (tRPC)
- [x] chat.createConversation (create new conversation)
- [x] chat.getConversations (list user's conversations)
- [x] chat.getMessages (get messages from conversation)
- [x] chat.sendMessage (send message + get response)
- [x] chat.deleteConversation (delete conversation)
- [x] chat.saveFeedback (save message feedback)
- [x] Test all chat routes with auth guards

## Phase 6: Admin API Routes (tRPC)
- [x] admin.getStats (dashboard statistics)
- [x] admin.getFiles (list indexed files with pagination)
- [x] admin.triggerSync (trigger manual OneDrive sync)
- [x] admin.getSyncHistory (get sync operation history)
- [x] Test all admin routes with role-based guards

## Phase 7: Frontend - Chat UI
- [x] Create ChatWindow component with message display
- [x] Create MessageBubble component for user/assistant messages
- [x] Create SourceCard component for document citations
- [x] Create InputBar component with text area and send button
- [x] Create conversation history sidebar
- [x] Implement message streaming UI with loading states
- [x] Add copy, feedback, and expand source buttons
- [x] Implement suggestion chips on empty state

## Phase 8: Frontend - Pages
- [x] Create Home page with landing and login CTA
- [x] Create Chat page with sidebar and main chat area
- [x] Create Admin page with dashboard and file management
- [x] Update App.tsx routing for all pages
- [x] Implement authentication flow and redirects

## Phase 9: Frontend - Styling
- [x] Apply Jossie-inspired color scheme (blue, green, white)
- [x] Create responsive layouts for mobile/tablet/desktop
- [x] Add animations and transitions
- [x] Ensure accessibility (WCAG 2.1)
- [x] Test on mobile devices

## Phase 10: Documentation
- [x] Write comprehensive README.md
- [x] Document all API endpoints (tRPC procedures)
- [x] Create setup instructions for development
- [x] Add Azure AD setup guide for production
- [x] Document all environment variables
- [x] Add troubleshooting section

## Phase 11: Testing (Optional)
- [ ] Write vitest tests for document parsers
- [x] Write vitest tests for chunker (10/10 tests passing)
- [ ] Write vitest tests for embedder
- [ ] Write vitest tests for vector search
- [ ] Write vitest tests for tRPC procedures
- [ ] Write vitest tests for React components
- [ ] Set up CI/CD pipeline

## Phase 12: Demo Data & Seed
- [ ] Create seed data: admin user, employee users
- [ ] Create sample conversations with messages
- [ ] Create sample indexed files
- [ ] Create sample sync runs
- [ ] Populate with realistic data

## Phase 13: Production Readiness
- [ ] Add error boundaries and error pages
- [ ] Implement proper error logging
- [ ] Add rate limiting
- [ ] Add request validation
- [ ] Add CORS configuration
- [ ] Add security headers
- [ ] Test with real Azure AD credentials
- [ ] Test with real OpenAI API
- [ ] Performance optimization
- [ ] Load testing

## Phase 14: Deployment
- [ ] Create deployment guide
- [ ] Set up environment for production
- [ ] Configure custom domain
- [ ] Set up SSL/TLS
- [ ] Configure backups
- [ ] Set up monitoring and alerts
- [ ] Create runbook for operations

## Notes
- DEMO MODE: Using mock data and placeholder credentials for demonstration
- LLM temperature must be 0.2 for all answer generation
- Use pino logger for all logging (no console.log)
- All environment variables must go through webdev_request_secrets
- Static assets must use manus-upload-file --webdev
- Database schema uses Drizzle ORM (not Prisma)
- Auth uses Manus OAuth (built-in to Manus platform)
- Azure AD and OpenAI credentials to be configured in production
- Demo will use mock LLM responses and simulated OneDrive data

## Design & Branding
- [x] Extract and adapt Jossie Construction logo for knowledge chat
- [x] Create professional color palette (blue #0066cc, green #00aa44)
- [x] Design responsive layout for all screen sizes
- [x] Create consistent typography and spacing
- [x] Add Jossie branding throughout UI
