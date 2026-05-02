# Jossie Virtual Employee - Company Knowledge Chat

A production-ready internal enterprise AI chat assistant powered by Retrieval-Augmented Generation (RAG), where employees can securely sign in and query company documents stored in OneDrive, receiving streamed, source-cited answers.

## Overview

Jossie Virtual Employee is a comprehensive knowledge management system that:

- **Authenticates employees** via Microsoft Entra ID (Azure AD)
- **Indexes company documents** from OneDrive automatically
- **Generates embeddings** for semantic search
- **Retrieves relevant documents** using vector similarity
- **Generates answers** with source citations using GPT-4o
- **Provides admin controls** for sync management and analytics
- **Maintains conversation history** for each user

## Architecture

### Backend Stack
- **Framework**: Express.js + tRPC
- **Database**: MySQL with Drizzle ORM
- **Vector Storage**: Qdrant (mock for demo)
- **LLM**: OpenAI GPT-4o
- **Embeddings**: OpenAI text-embedding-3-small
- **Document Parsing**: pdf-parse, mammoth, xlsx, pptx-parser
- **Authentication**: Manus OAuth + Microsoft Entra ID

### Frontend Stack
- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui
- **State Management**: tRPC + React Query
- **Routing**: Wouter

### Infrastructure
- **Docker Compose**: PostgreSQL, Redis, Qdrant
- **Logging**: Pino
- **Testing**: Vitest

## Quick Start

### Prerequisites
- Node.js 22+
- Docker & Docker Compose
- Microsoft Azure AD credentials (for production)
- OpenAI API key (for production)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd knowledge-chat
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your credentials
   ```

4. **Start Docker services** (for production setup)
   ```bash
   docker-compose up -d
   ```

5. **Run database migrations**
   ```bash
   pnpm db:push
   ```

6. **Start development server**
   ```bash
   pnpm dev
   ```

7. **Open in browser**
   ```
   http://localhost:3000
   ```

## Environment Variables

### Required (Demo Mode)
```env
# Application
VITE_APP_TITLE=Jossie Virtual Employee
VITE_APP_LOGO=/manus-storage/jossie_logo_46c22d68.webp

# Database
DATABASE_URL=mysql://user:password@localhost:3306/knowledge_chat

# Authentication (Manus Platform)
JWT_SECRET=<generated-by-platform>
VITE_APP_ID=<generated-by-platform>
OAUTH_SERVER_URL=<generated-by-platform>
VITE_OAUTH_PORTAL_URL=<generated-by-platform>
OWNER_OPEN_ID=<your-open-id>
OWNER_NAME=<your-name>
```

### Optional (Production Setup)
```env
# Microsoft Azure AD
AZURE_AD_CLIENT_ID=<your-client-id>
AZURE_AD_CLIENT_SECRET=<your-client-secret>
AZURE_AD_TENANT_ID=<your-tenant-id>

# OneDrive
ONEDRIVE_FOLDER_PATH=/Backups

# OpenAI
OPENAI_API_KEY=<your-api-key>
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_CHAT_MODEL=gpt-4o

# Qdrant
QDRANT_URL=http://localhost:6333
QDRANT_COLLECTION=company_knowledge

# Redis
REDIS_URL=redis://localhost:6379

# Chunking
CHUNK_SIZE=800
CHUNK_OVERLAP=100
TOP_K_RESULTS=8
MAX_FILE_SIZE_MB=50

# Sync Schedule
SYNC_SCHEDULE=0 2 * * *
```

## Azure AD Setup (Production)

### 1. Create App Registration

1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to **Azure Active Directory** → **App registrations**
3. Click **New registration**
4. Fill in:
   - **Name**: Jossie Virtual Employee
   - **Supported account types**: Accounts in this organizational directory only
   - **Redirect URI**: `https://your-domain.com/api/oauth/callback`
5. Click **Register**

### 2. Configure API Permissions

1. Go to **API permissions**
2. Click **Add a permission**
3. Select **Microsoft Graph**
4. Choose **Delegated permissions**
5. Search and add:
   - `Files.Read.All` - Read files in OneDrive
   - `User.Read` - Read user profile
6. Click **Grant admin consent**

### 3. Create Client Secret

1. Go to **Certificates & secrets**
2. Click **New client secret**
3. Set expiration (e.g., 24 months)
4. Copy the secret value (you won't see it again)

### 4. Get Tenant ID

1. Go to **Overview**
2. Copy the **Directory (tenant) ID**

### 5. Update Environment Variables

```env
AZURE_AD_CLIENT_ID=<Application (client) ID>
AZURE_AD_CLIENT_SECRET=<Client secret value>
AZURE_AD_TENANT_ID=<Directory (tenant) ID>
```

## Features

### User Features
- ✅ Secure Microsoft Entra ID login
- ✅ Chat interface with conversation history
- ✅ Real-time streaming responses
- ✅ Source citation with document links
- ✅ Message feedback (thumbs up/down)
- ✅ Copy message to clipboard
- ✅ Conversation management

### Admin Features
- ✅ Dashboard with sync statistics
- ✅ Manual sync trigger
- ✅ File indexing status
- ✅ Sync history
- ✅ File management
- ✅ Error tracking

### Technical Features
- ✅ Multi-format document support (PDF, DOCX, XLSX, PPTX, TXT, CSV)
- ✅ Token-aware text chunking
- ✅ Semantic search with embeddings
- ✅ Conversation persistence
- ✅ Admin role-based access control
- ✅ Comprehensive error handling
- ✅ Structured logging

## Database Schema

### Users
```sql
- id (int, primary key)
- openId (varchar, unique)
- name (text)
- email (varchar)
- loginMethod (varchar)
- role (enum: 'user', 'admin')
- createdAt (timestamp)
- updatedAt (timestamp)
- lastSignedIn (timestamp)
```

### Conversations
```sql
- id (varchar, primary key)
- userId (int, foreign key)
- title (text)
- createdAt (timestamp)
- updatedAt (timestamp)
```

### Messages
```sql
- id (varchar, primary key)
- conversationId (varchar, foreign key)
- role (enum: 'user', 'assistant')
- content (longtext)
- sources (json)
- feedback (enum: 'positive', 'negative', 'neutral')
- tokensUsed (int)
- createdAt (timestamp)
```

### IndexedFiles
```sql
- id (varchar, primary key)
- oneDriveId (varchar, unique)
- name (varchar)
- path (varchar)
- mimeType (varchar)
- sizeBytes (bigint)
- status (enum: 'created', 'updated', 'indexed', 'failed', 'deleted')
- chunkCount (int)
- errorMessage (text)
- indexedAt (timestamp)
- createdAt (timestamp)
- updatedAt (timestamp)
```

### SyncRuns
```sql
- id (varchar, primary key)
- status (enum: 'running', 'completed', 'failed')
- filesFound (int)
- filesIndexed (int)
- filesSkipped (int)
- filesFailed (int)
- startedAt (timestamp)
- completedAt (timestamp)
```

## API Endpoints

### Chat Procedures (tRPC)
- `chat.createConversation()` - Create new conversation
- `chat.getConversations()` - List user's conversations
- `chat.getMessages(conversationId)` - Get messages in conversation
- `chat.sendMessage(conversationId, content)` - Send message and get response
- `chat.deleteConversation(conversationId)` - Delete conversation
- `chat.saveFeedback(messageId, feedback)` - Save message feedback

### Admin Procedures (tRPC)
- `admin.getStats()` - Get dashboard statistics
- `admin.getFiles(status?, search?, page?)` - List indexed files
- `admin.triggerSync()` - Manually trigger OneDrive sync
- `admin.getSyncHistory()` - Get sync operation history

## Development

### Project Structure
```
knowledge-chat/
├── client/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── lib/            # Client utilities
│   │   ├── App.tsx         # Router
│   │   └── main.tsx        # Entry point
│   └── index.html
├── server/
│   ├── db.ts               # Database queries
│   ├── routers.ts          # tRPC procedures
│   ├── _core/              # Framework code
│   └── storage.ts          # S3 storage helpers
├── lib/
│   ├── ingestion/          # Document parsing & chunking
│   ├── retrieval/          # Vector search & LLM
│   └── logger.ts           # Logging
├── drizzle/
│   └── schema.ts           # Database schema
├── docker-compose.yml      # Services
└── README.md
```

### Running Tests
```bash
pnpm test
```

### Type Checking
```bash
pnpm check
```

### Formatting
```bash
pnpm format
```

## Demo Mode

The application ships with mock implementations for demonstration:

- **Mock Embeddings**: Deterministic embeddings based on text hash
- **Mock Qdrant**: In-memory vector store
- **Mock LLM**: Pre-written responses based on query keywords
- **Mock OneDrive**: Sample file data

To enable real integrations, configure the environment variables for:
- Azure AD (authentication)
- OpenAI (embeddings & chat)
- Qdrant (vector storage)

## Performance Considerations

### Chunking
- Default chunk size: 800 tokens
- Overlap: 100 tokens
- Minimum chunk size: 50 tokens
- Respects sentence boundaries

### Retrieval
- Top-K results: 8 documents
- Similarity threshold: 0.65
- Response time: <2 seconds

### Indexing
- Batch embedding size: 20 chunks
- Retry logic with exponential backoff
- Incremental sync support

## Security

- ✅ Authentication via Microsoft Entra ID
- ✅ Role-based access control (admin/user)
- ✅ Secure session cookies
- ✅ HTTPS-only in production
- ✅ Environment variable isolation
- ✅ SQL injection prevention (Drizzle ORM)
- ✅ XSS protection (React)

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
**Solution**: Ensure MySQL is running and DATABASE_URL is correct

### OAuth Callback Error
```
Error: Invalid session cookie
```
**Solution**: Check JWT_SECRET and OAUTH_SERVER_URL environment variables

### Empty Search Results
```
No relevant documents found
```
**Solution**: Ensure files are indexed and sync completed successfully

## License

MIT

## Support

For issues and questions, please refer to the documentation or contact the development team.

---

**Jossie Virtual Employee** - Bringing your company's knowledge to your fingertips.
