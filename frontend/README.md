# Flow Analytics - Frontend

Sistem za upravljanje likvidnošću i zalihama benzinskih pumpi.

## 🚀 Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Auth:** NextAuth.js
- **Database:** PostgreSQL (Neon) + Prisma ORM
- **Charts:** Recharts
- **Icons:** Lucide React

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth pages (login)
│   ├── (dashboard)/       # Dashboard pages
│   └── api/               # API routes
├── components/
│   ├── charts/            # Chart components
│   ├── dashboard/         # Dashboard widgets
│   ├── layout/            # Layout components
│   ├── providers/         # Context providers
│   ├── ui/                # Reusable UI components
│   └── widgets/           # Dashboard widgets
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities & configs
└── types/                 # TypeScript types
```

## 🎨 UI Components

### Form Components
- `Input` - Text input with icons, validation
- `Select` - Dropdown select
- `Checkbox` - Checkbox with label
- `Textarea` - Multi-line input
- `Button` - Multiple variants & sizes

### Feedback Components
- `Modal` - Dialog modal
- `Toast` - Toast notifications
- `Alert` - Alert boxes
- `Badge` - Status badges
- `Spinner` - Loading spinners
- `Skeleton` - Skeleton loaders

### Navigation Components
- `Breadcrumbs` - Auto-generated breadcrumbs
- `Tabs` - Tab navigation
- `Stepper` - Step wizard
- `Dropdown` - Dropdown menu

### Display Components
- `Card` - Card containers
- `Avatar` - User avatars
- `Progress` - Progress bars
- `Tooltip` - Hover tooltips
- `DataTable` - Sortable, filterable tables

## 📊 Dashboard Pages

| Page | Route | Description |
|------|-------|-------------|
| Dashboard | `/dashboard` | Main dashboard with KPIs |
| Pumpe | `/dashboard/stations` | Gas stations management |
| Proizvodi | `/dashboard/products` | Products catalog |
| Rezervoari | `/dashboard/tanks` | Fuel tank monitoring |
| Zalihe | `/dashboard/inventory` | Inventory management |
| Cijene | `/dashboard/pricing` | Price management |
| Isporuke | `/dashboard/deliveries` | Delivery tracking |
| Smjene | `/dashboard/shifts` | Shift management |
| Transakcije | `/dashboard/transactions` | Transaction history |
| Narudžbe | `/dashboard/orders` | Order management |
| Fakture | `/dashboard/invoices` | Invoice management |
| Kompenzacije | `/dashboard/compensations` | Compensation tracking |
| Kupci | `/dashboard/customers` | Customer management |
| Dobavljači | `/dashboard/suppliers` | Supplier management |
| Analitika | `/dashboard/analytics` | Analytics & KPIs |
| Alerti | `/dashboard/alerts` | Alert management |
| Izvještaji | `/dashboard/reports` | Report generation |
| Kalendar | `/dashboard/calendar` | Event calendar |
| Audit Log | `/dashboard/audit` | Activity log |
| Postavke | `/dashboard/settings` | System settings |

## 🔧 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database (or Neon account)

### Installation

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your database URL and secrets

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database
npx prisma db seed

# Start development server
npm run dev
```

### Environment Variables

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="your-secret"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_PYTHON_API_URL="http://localhost:8000"
```

## 📦 Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
npm run prisma   # Prisma CLI
```

## 🎯 Features

### Authentication
- Email/password login
- Role-based access (admin, manager, analyst)
- Session management

### Dashboard
- Real-time KPI monitoring
- Live sales widget
- Weather widget
- Alert notifications
- Quick actions

### Analytics
- Liquidity analysis (CCC, DIO, DSO, DPO)
- Profitability tracking
- Sales forecasting (Prophet integration)
- Inventory movements

### Data Management
- CRUD operations for all entities
- Bulk actions
- CSV/JSON export
- Print functionality

### UI/UX
- Responsive design
- Dark sidebar navigation
- Command palette (Cmd+K)
- Toast notifications
- Loading states
- Error boundaries

## 🔐 User Roles

| Role | Access |
|------|--------|
| Admin | Full access |
| Manager | Read/write, no settings |
| Analyst | Read-only |

## 📄 License

Private - All rights reserved.

---

Built with ❤️ by Flow Team
