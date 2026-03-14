# CLaaS2SaaS CRM — Frontend

Full React + Vite frontend built from the mock-up HTML prototypes.

## Quick Start

```bash
cd crm-project
npm install
npm run dev
# → http://localhost:5173
```

## All Pages & Routes

| Route | Page | Status |
|---|---|---|
| `/` | Home Dashboard | ✅ |
| `/companies` | Company List | ✅ Click row → detail |
| `/companies/:id` | Company Details | ✅ 3-col layout + tabs |
| `/company-details` | Company Details (alias) | ✅ |
| `/contacts` | Contact List | ✅ Click row → detail |
| `/contacts/:id` | Contact Details | ✅ 3-col layout + tabs |
| `/opportunities` | Opportunity List | ✅ Click row → detail |
| `/opportunities/:id` | Opportunity Details | ✅ 3-col layout + tabs |
| `/pipeline` | Pipeline | 🚧 Stub |
| `/csv-import` | CSV Import | 🚧 Stub |

## Connecting to Laravel API

In `src/services/api.js`, set:
```js
const USE_MOCK = false   // was: true
```

Vite proxies `/api/*` → `http://localhost:8000` (your Laravel server).

### Expected endpoints
```
GET  /api/companies           GET  /api/companies/{id}
GET  /api/contacts            GET  /api/contacts/{id}
GET  /api/opportunities       GET  /api/opportunities/{id}
POST /api/opportunities       PUT  /api/opportunities/{id}
```

## Project Structure

```
src/
├── components/
│   ├── layout/
│   │   ├── AppShell.jsx     # Root layout (header + sidebar + main)
│   │   ├── Header.jsx       # Fixed top navigation bar
│   │   └── Sidebar.jsx      # Collapsible sidebar with all nav links
│   └── ui/
│       └── Shared.jsx       # Topbar, Btn, FieldRow, Section, QuickActions,
│                            #   Tabs, PanelHeader, InfoCard, Timeline,
│                            #   Pagination, SummaryCard, Spinner
├── pages/
│   ├── Home.jsx             # Dashboard with KPIs, SOP queue, rail
│   ├── CompanyList.jsx      # Companies table with search/filter
│   ├── CompanyDetails.jsx   # 3-col detail: left fields | centre tabs | right workflow
│   ├── ContactList.jsx      # Contacts table with CILOS status
│   ├── ContactDetails.jsx   # 3-col detail: left fields | centre tabs | right queue
│   ├── OpportunityList.jsx  # Opportunities table with stage summary strip
│   ├── OpportunityDetails.jsx # 3-col detail: left fields | centre tabs | right control
│   └── Placeholder.jsx      # Stub for unimplemented pages
├── router/
│   └── AppRouter.jsx        # All route definitions
├── services/
│   └── api.js               # Axios + mock-aware service methods
└── data/
    └── mockData.js          # Full mock data for all entities
```
