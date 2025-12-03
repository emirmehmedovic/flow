# 🛡️ Best Practices & Security Guidelines
## Analitički Sistem - Tehnički Standardi i Sigurnosne Prakse

---

# 📋 Pregled

Ovaj dokument definiše najbolje prakse, sigurnosne standarde i performance optimizacije za kompletan tech stack projekta.

---

# 🎯 Tech Stack Overview

- **Frontend:** Next.js 14+ (App Router), React 18+, TypeScript
- **Backend:** Next.js API Routes, Python FastAPI
- **Database:** PostgreSQL 15+, Prisma ORM
- **Auth:** NextAuth.js
- **Analytics:** pandas, numpy, Prophet, scikit-learn
- **Visualization:** Apache ECharts, Recharts
- **Deployment:** Docker, NGINX

---

# 1. 🗄️ Prisma ORM - Best Practices

## 1.1. Singleton Pattern za Prisma Client

**❌ LOŠE - Kreiranje novog client-a na svakom import-u:**
```typescript
// NIKADA ovako!
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default prisma
```

**✅ DOBRO - Singleton pattern:**
```typescript
// /src/lib/prisma.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

**Zašto?**
- Sprječava kreiranje multiple konekcija u development-u (hot reload)
- Štedi database resources
- Bolje performanse

---

## 1.2. Connection Pooling

**✅ Optimalna Prisma konfiguracija:**
```prisma
// schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["fullTextSearch", "fullTextIndex"]
}
```

**✅ Database URL sa connection pool parametrima:**
```env
# .env
DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public&connection_limit=10&pool_timeout=30"
```

**Connection Pool Preporuke:**
- **Development:** `connection_limit=5`
- **Production (mali server):** `connection_limit=10-20`
- **Production (veliki server):** `connection_limit=50-100`
- **Formula:** `connection_limit = (CPU cores * 2) + disk spindles`

---

## 1.3. Query Optimization

**❌ LOŠE - N+1 Problem:**
```typescript
// Ovo kreira 1 query za pumpe + N queries za proizvode!
const stations = await prisma.station.findMany()

for (const station of stations) {
  const products = await prisma.stationProduct.findMany({
    where: { stationId: station.id }
  })
  console.log(products)
}
```

**✅ DOBRO - Include relations:**
```typescript
const stations = await prisma.station.findMany({
  include: {
    products: {
      include: {
        product: true
      }
    }
  }
})
```

**✅ JOŠ BOLJE - Select samo potrebna polja:**
```typescript
const stations = await prisma.station.findMany({
  select: {
    id: true,
    naziv: true,
    products: {
      select: {
        id: true,
        nabavnaCijena: true,
        prodajnaCijena: true,
        product: {
          select: {
            naziv: true,
            sifra: true
          }
        }
      }
    }
  }
})
```

---

## 1.4. Transactions & Error Handling

**✅ Korištenje Interactive Transactions:**
```typescript
async function createSaleWithItems(saleData: SaleData) {
  return await prisma.$transaction(async (tx) => {
    // 1. Kreiraj prodaju
    const sale = await tx.sale.create({
      data: {
        stationId: saleData.stationId,
        datumVrijeme: new Date(),
        ukupnoIznos: 0,
        ukupnoCOGS: 0,
        nacinPlacanja: saleData.nacinPlacanja
      }
    })

    // 2. Dodaj stavke
    let totalAmount = 0
    let totalCOGS = 0

    for (const item of saleData.items) {
      const saleItem = await tx.saleItem.create({
        data: {
          saleId: sale.id,
          productId: item.productId,
          kolicina: item.kolicina,
          cijena: item.cijena,
          nabavnaCijena: item.nabavnaCijena,
          ukupnoIznos: item.kolicina * item.cijena,
          ukupnoCOGS: item.kolicina * item.nabavnaCijena
        }
      })

      totalAmount += item.kolicina * item.cijena
      totalCOGS += item.kolicina * item.nabavnaCijena
    }

    // 3. Update totala
    const updatedSale = await tx.sale.update({
      where: { id: sale.id },
      data: {
        ukupnoIznos: totalAmount,
        ukupnoCOGS: totalCOGS
      }
    })

    return updatedSale
  }, {
    maxWait: 5000, // Maksimalno čekanje na lock (5s)
    timeout: 10000, // Maksimalno trajanje transakcije (10s)
    isolationLevel: 'ReadCommitted' // Isolation level
  })
}
```

**✅ Proper Error Handling:**
```typescript
try {
  const result = await createSaleWithItems(data)
  return result
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // Poznate Prisma greške
    if (error.code === 'P2002') {
      throw new Error('Unique constraint violation')
    }
    if (error.code === 'P2025') {
      throw new Error('Record not found')
    }
  }
  
  if (error instanceof Prisma.PrismaClientValidationError) {
    throw new Error('Invalid data provided')
  }
  
  // Generic error
  throw error
}
```

---

## 1.5. Indexing Strategy

**✅ Dodaj indekse za često korištene queries:**
```prisma
model Sale {
  id              String   @id @default(cuid())
  stationId       String
  datumVrijeme    DateTime
  nacinPlacanja   String
  
  station         Station  @relation(fields: [stationId], references: [id])
  
  // Indeksi za brže pretraživanje
  @@index([stationId])                    // Filter po pumpi
  @@index([datumVrijeme])                 // Filter po datumu
  @@index([nacinPlacanja])                // Filter po načinu plaćanja
  @@index([stationId, datumVrijeme])     // Composite index (najčešći query)
  @@map("sales")
}
```

**Pravila za indeksiranje:**
- ✅ Indeksiraj foreign keys
- ✅ Indeksiraj polja koja se koriste u WHERE clauses
- ✅ Indeksiraj polja koja se koriste u ORDER BY
- ❌ NE indeksiraj polja sa niskom kardinalošću (npr. boolean)
- ❌ NE pravi previše indeksa (usporavaju INSERT/UPDATE)

---

## 1.6. Soft Deletes

**✅ Umjesto brisanja, označi kao neaktivno:**
```prisma
model Station {
  id      String   @id @default(cuid())
  naziv   String
  aktivna Boolean  @default(true)
  deletedAt DateTime?  // Soft delete timestamp
  
  @@map("stations")
}
```

```typescript
// "Brisanje" pumpe
await prisma.station.update({
  where: { id: stationId },
  data: {
    aktivna: false,
    deletedAt: new Date()
  }
})

// Queries automatski filtriraju neaktivne
const activeStations = await prisma.station.findMany({
  where: { aktivna: true }
})
```

---

# 2. 🔐 Next.js & NextAuth - Security Best Practices

## 2.1. Environment Variables Security

**✅ Proper .env struktura:**
```env
# .env (NIKADA ne commit-uj ovaj fajl!)

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/db"

# NextAuth
NEXTAUTH_SECRET="min-32-karaktera-random-string-generisan-openssl"
NEXTAUTH_URL="http://localhost:3000"

# Python Analytics
NEXT_PUBLIC_ANALYTICS_API_URL="http://localhost:8000"

# Feature Flags
NEXT_PUBLIC_ENABLE_DEBUG="false"
```

**✅ Generisanje jakog NEXTAUTH_SECRET:**
```bash
# U terminal-u
openssl rand -base64 32
```

**✅ .env.example za tim:**
```env
# .env.example (commit-uj ovaj fajl)

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/analytics_db"

# NextAuth (generiši sa: openssl rand -base64 32)
NEXTAUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# Python Analytics
NEXT_PUBLIC_ANALYTICS_API_URL="http://localhost:8000"
```

---

## 2.2. NextAuth Configuration

**✅ Secure NextAuth setup:**
```typescript
// /src/app/api/auth/[...nextauth]/route.ts
import NextAuth, { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials")
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { company: true }
        })

        if (!user || !user.aktivanKorisnik) {
          throw new Error("User not found or inactive")
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          throw new Error("Invalid password")
        }

        return {
          id: user.id,
          email: user.email,
          name: `${user.ime} ${user.prezime}`,
          role: user.role,
          companyId: user.companyId
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 dana
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.role = user.role
        token.companyId = user.companyId
      }
      
      // Update token on session update
      if (trigger === "update" && session) {
        token = { ...token, ...session }
      }
      
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!
        session.user.role = token.role as string
        session.user.companyId = token.companyId as string
      }
      return session
    }
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
```

---

## 2.3. Password Hashing

**✅ Bcrypt za password hashing:**
```typescript
import bcrypt from 'bcryptjs'

// Registracija korisnika
async function registerUser(email: string, password: string) {
  // NIKADA ne stavljaj hardcoded salt rounds!
  const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10')
  
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS)
  
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      // ... ostala polja
    }
  })
  
  return user
}

// Login validacija
async function validatePassword(plainPassword: string, hashedPassword: string) {
  return await bcrypt.compare(plainPassword, hashedPassword)
}
```

**Password Policy:**
- Minimum 8 karaktera
- Mora sadržavati: veliko slovo, malo slovo, broj, specijalni karakter
- Implementirati rate limiting za login pokušaje

---

## 2.4. API Route Protection

**✅ Middleware za auth check:**
```typescript
// /src/middleware.ts
import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAuth = !!token
    const isAuthPage = req.nextUrl.pathname.startsWith("/login")

    if (isAuthPage) {
      if (isAuth) {
        return NextResponse.redirect(new URL("/dashboard", req.url))
      }
      return null
    }

    if (!isAuth) {
      let from = req.nextUrl.pathname
      if (req.nextUrl.search) {
        from += req.nextUrl.search
      }

      return NextResponse.redirect(
        new URL(`/login?from=${encodeURIComponent(from)}`, req.url)
      )
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token
    },
  }
)

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/stations/:path*",
    "/api/products/:path*",
  ]
}
```

**✅ API Route sa auth check:**
```typescript
// /src/app/api/stations/route.ts
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  // 1. Check authentication
  const session = await getServerSession(authOptions)
  
  if (!session || !session.user?.companyId) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  // 2. Multi-tenant isolation
  const stations = await prisma.station.findMany({
    where: {
      companyId: session.user.companyId // KRITIČNO: Filter po companyId!
    }
  })

  return NextResponse.json({ stations })
}
```

---

## 2.5. Role-Based Access Control (RBAC)

**✅ RBAC Helper funkcije:**
```typescript
// /src/lib/rbac.ts
export enum Role {
  ADMIN = 'admin',
  MANAGER = 'manager',
  ANALYST = 'analyst',
  VIEWER = 'viewer'
}

export const roleHierarchy: Record<Role, number> = {
  [Role.ADMIN]: 4,
  [Role.MANAGER]: 3,
  [Role.ANALYST]: 2,
  [Role.VIEWER]: 1
}

export function hasPermission(userRole: string, requiredRole: Role): boolean {
  const userLevel = roleHierarchy[userRole as Role] || 0
  const requiredLevel = roleHierarchy[requiredRole]
  
  return userLevel >= requiredLevel
}

export function requireRole(requiredRole: Role) {
  return async (session: any) => {
    if (!session?.user?.role) {
      throw new Error('Unauthorized')
    }
    
    if (!hasPermission(session.user.role, requiredRole)) {
      throw new Error('Forbidden: Insufficient permissions')
    }
    
    return true
  }
}
```

**✅ Korištenje u API route:**
```typescript
import { requireRole, Role } from '@/lib/rbac'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Samo ADMIN i MANAGER mogu brisati pumpe
  try {
    await requireRole(Role.MANAGER)(session)
  } catch (error) {
    return NextResponse.json(
      { error: 'Forbidden: Only managers can delete stations' },
      { status: 403 }
    )
  }

  // ... brisanje pumpe
}
```

---

## 2.6. CSRF Protection

**✅ Next.js već ima built-in CSRF protection, ali možeš dodatno:**
```typescript
// /src/lib/csrf.ts
import { headers } from 'next/headers'

export function verifyCsrfToken(request: NextRequest) {
  const headersList = headers()
  const origin = headersList.get('origin')
  const host = headersList.get('host')

  // Provjeri da li request dolazi sa istog host-a
  if (!origin || !origin.includes(host!)) {
    throw new Error('CSRF token validation failed')
  }
}
```

---

## 2.7. Rate Limiting

**✅ Simple rate limiting sa Redis:**
```typescript
// /src/lib/rate-limit.ts
import { Redis } from '@upstash/redis'

const redis = Redis.fromEnv()

export async function rateLimit(
  identifier: string,
  limit: number = 10,
  window: number = 60 // seconds
) {
  const key = `rate-limit:${identifier}`
  const count = await redis.incr(key)
  
  if (count === 1) {
    await redis.expire(key, window)
  }
  
  if (count > limit) {
    return {
      success: false,
      remaining: 0,
      reset: window
    }
  }
  
  return {
    success: true,
    remaining: limit - count,
    reset: window
  }
}
```

**✅ Korištenje u login route:**
```typescript
export async function POST(request: NextRequest) {
  const body = await request.json()
  const { email } = body

  // Rate limit: 5 pokušaja u 15 minuta
  const rateLimitResult = await rateLimit(`login:${email}`, 5, 900)
  
  if (!rateLimitResult.success) {
    return NextResponse.json(
      { 
        error: 'Too many login attempts. Please try again later.',
        retryAfter: rateLimitResult.reset
      },
      { status: 429 }
    )
  }

  // ... login logic
}
```

---

# 3. 🐍 Python FastAPI - Best Practices

## 3.1. Database Connection Pooling

**✅ SQLAlchemy sa connection pooling:**
```python
# /python-analytics/app/database.py
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import QueuePool
import os

DATABASE_URL = os.getenv("DATABASE_URL")

# Connection pool configuration
engine = create_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_size=10,              # Normalan pool size
    max_overflow=20,           # Dodatne konekcije ako je potrebno
    pool_timeout=30,           # Timeout za čekanje konekcije
    pool_recycle=3600,         # Recycle konekcije nakon 1h
    pool_pre_ping=True,        # Test konekcije prije korištenja
    echo=False,                # Set to True za debugging
    connect_args={
        "connect_timeout": 10,
        "options": "-c timezone=utc"
    }
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Dependency za FastAPI
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

---

## 3.2. Async Support

**✅ Async database operations:**
```python
# /python-analytics/app/database_async.py
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

# Async engine
engine = create_async_engine(
    DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://"),
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,
    echo=False
)

AsyncSessionLocal = sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False
)

async def get_db_async():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
```

**✅ Async API endpoint:**
```python
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

router = APIRouter()

@router.get("/sales-metrics/{station_id}")
async def get_sales_metrics(
    station_id: str,
    db: AsyncSession = Depends(get_db_async)
):
    # Async query
    result = await db.execute(
        select(Sale).where(Sale.stationId == station_id)
    )
    sales = result.scalars().all()
    
    return {"sales": sales}
```

---

## 3.3. Input Validation sa Pydantic

**✅ Pydantic models za validation:**
```python
# /python-analytics/app/schemas.py
from pydantic import BaseModel, Field, validator
from datetime import datetime
from typing import Optional

class KPIRequest(BaseModel):
    station_id: str = Field(..., min_length=1, description="Station ID")
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    
    @validator('start_date', 'end_date')
    def validate_dates(cls, v):
        if v and v > datetime.now():
            raise ValueError('Date cannot be in the future')
        return v
    
    @validator('end_date')
    def validate_date_range(cls, v, values):
        if v and 'start_date' in values and values['start_date']:
            if v < values['start_date']:
                raise ValueError('end_date must be after start_date')
        return v

    class Config:
        json_schema_extra = {
            "example": {
                "station_id": "clx123456789",
                "start_date": "2024-01-01T00:00:00Z",
                "end_date": "2024-12-31T23:59:59Z"
            }
        }
```

**✅ Korištenje u endpoint-u:**
```python
@router.post("/calculate-kpi")
async def calculate_kpi(
    request: KPIRequest,
    db: Session = Depends(get_db)
):
    # Pydantic automatski validira input
    kpi_service = KPIService(db)
    result = kpi_service.calculate(
        request.station_id,
        request.start_date,
        request.end_date
    )
    return result
```

---

## 3.4. Error Handling & Logging

**✅ Centralizovano error handling:**
```python
# /python-analytics/app/exceptions.py
from fastapi import HTTPException, Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
import logging

logger = logging.getLogger(__name__)

class DatabaseError(Exception):
    """Custom exception za database greške"""
    pass

class KPICalculationError(Exception):
    """Custom exception za KPI kalkulacione greške"""
    pass

async def database_exception_handler(request: Request, exc: DatabaseError):
    logger.error(f"Database error: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "Database error occurred",
            "detail": str(exc),
            "path": request.url.path
        }
    )

async def validation_exception_handler(request: Request, exc: RequestValidationError):
    logger.warning(f"Validation error: {exc}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "error": "Validation error",
            "detail": exc.errors(),
            "path": request.url.path
        }
    )
```

**✅ Registrovanje u FastAPI app:**
```python
# /python-analytics/app/main.py
from fastapi import FastAPI
from .exceptions import (
    database_exception_handler,
    validation_exception_handler,
    DatabaseError
)
from fastapi.exceptions import RequestValidationError

app = FastAPI()

# Register exception handlers
app.add_exception_handler(DatabaseError, database_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)

# Structured logging
import logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("app.log"),
        logging.StreamHandler()
    ]
)
```

---

## 3.5. Dependency Injection

**✅ Reusable dependencies:**
```python
# /python-analytics/app/dependencies.py
from fastapi import Depends, HTTPException, Header
from sqlalchemy.orm import Session
from .database import get_db
from typing import Optional

async def verify_api_key(x_api_key: str = Header(...)):
    """Verify API key za security"""
    expected_key = os.getenv("API_KEY")
    if x_api_key != expected_key:
        raise HTTPException(
            status_code=401,
            detail="Invalid API Key"
        )
    return x_api_key

def get_kpi_service(db: Session = Depends(get_db)) -> KPIService:
    """Factory za KPI Service"""
    return KPIService(db)

# Korištenje
@router.get("/metrics")
async def get_metrics(
    kpi_service: KPIService = Depends(get_kpi_service),
    api_key: str = Depends(verify_api_key)
):
    return kpi_service.calculate_metrics()
```

---

## 3.6. Caching sa Redis

**✅ Redis caching za skupe operacije:**
```python
# /python-analytics/app/cache.py
import redis
import json
import hashlib
from functools import wraps

redis_client = redis.Redis(
    host=os.getenv("REDIS_HOST", "localhost"),
    port=int(os.getenv("REDIS_PORT", 6379)),
    db=0,
    decode_responses=True
)

def cache_result(ttl: int = 3600):
    """Decorator za caching rezultata"""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Kreiraj cache key od funkcije i argumenata
            cache_key = f"{func.__name__}:{hashlib.md5(str(args).encode() + str(kwargs).encode()).hexdigest()}"
            
            # Provjeri cache
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
            
            # Izračunaj rezultat
            result = func(*args, **kwargs)
            
            # Sačuvaj u cache
            redis_client.setex(
                cache_key,
                ttl,
                json.dumps(result, default=str)
            )
            
            return result
        return wrapper
    return decorator

# Korištenje
class KPIService:
    @cache_result(ttl=1800)  # Cache 30 minuta
    def calculate_dio(self, station_id: str, start_date, end_date):
        # Skupa kalkulacija...
        return result
```

---

# 4. 🔒 General Security Best Practices

## 4.1. SQL Injection Prevention

**✅ NIKADA ne koristi string concatenation:**
```typescript
// ❌ LOŠE - SQL Injection vulnerability!
const userId = request.query.id
const result = await prisma.$queryRaw`SELECT * FROM users WHERE id = ${userId}`

// ✅ DOBRO - Parametrizovani query
const userId = request.query.id
const result = await prisma.user.findUnique({
  where: { id: userId }
})

// ✅ Ako moraš koristiti raw SQL, koristi parametrizaciju
const result = await prisma.$queryRaw`
  SELECT * FROM users WHERE id = ${Prisma.raw(userId)}
`
```

---

## 4.2. XSS Prevention

**✅ Next.js automatski sanitize-uje output, ali:**
```typescript
// ❌ LOŠE - dangerouslySetInnerHTML bez sanitizacije
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// ✅ DOBRO - Koristi DOMPurify
import DOMPurify from 'isomorphic-dompurify'

const sanitizedHTML = DOMPurify.sanitize(userInput)
<div dangerouslySetInnerHTML={{ __html: sanitizedHTML }} />

// ✅ JOŠ BOLJE - Izbjegni dangerouslySetInnerHTML
<div>{userInput}</div>  // React automatski escape-uje
```

---

## 4.3. Sensitive Data Exposure

**✅ NE šalji sensitive podatke u response:**
```typescript
// ❌ LOŠE - Password u response!
const user = await prisma.user.findUnique({
  where: { id: userId }
})
return NextResponse.json({ user })  // Šalje password hash!

// ✅ DOBRO - Exclude sensitive fields
const user = await prisma.user.findUnique({
  where: { id: userId },
  select: {
    id: true,
    email: true,
    ime: true,
    prezime: true,
    role: true,
    // password: false  // Explicitly exclude
  }
})
return NextResponse.json({ user })
```

---

## 4.4. CORS Configuration

**✅ Strict CORS policy:**
```typescript
// /src/middleware.ts
export function middleware(request: NextRequest) {
  const response = NextResponse.next()
  
  // Allow only specific origins
  const allowedOrigins = [
    'http://localhost:3000',
    'https://yourdomain.com'
  ]
  
  const origin = request.headers.get('origin')
  
  if (origin && allowedOrigins.includes(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin)
    response.headers.set('Access-Control-Allow-Credentials', 'true')
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  }
  
  return response
}
```

**✅ Python FastAPI CORS:**
```python
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Strict CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://yourdomain.com"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
    max_age=3600  # Cache preflight za 1h
)
```

---

## 4.5. Security Headers

**✅ Next.js security headers:**
```typescript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          }
        ]
      }
    ]
  }
}
```

---

# 5. ⚡ Performance Optimization

## 5.1. Database Query Optimization

**✅ Pagination za velike liste:**
```typescript
// ❌ LOŠE - Load svih podataka
const sales = await prisma.sale.findMany()

// ✅ DOBRO - Cursor-based pagination
const sales = await prisma.sale.findMany({
  take: 50,
  skip: 0,
  cursor: lastSaleId ? { id: lastSaleId } : undefined,
  orderBy: { datumVrijeme: 'desc' }
})

// ✅ JOŠ BOLJE - Server-side pagination komponenta
export async function SalesTable({ page = 1, pageSize = 50 }) {
  const sales = await prisma.sale.findMany({
    take: pageSize,
    skip: (page - 1) * pageSize,
    orderBy: { datumVrijeme: 'desc' }
  })
  
  const total = await prisma.sale.count()
  
  return (
    <Table data={sales} page={page} total={total} pageSize={pageSize} />
  )
}
```

---

## 5.2. React Performance

**✅ Server Components gdje je moguće:**
```typescript
// ✅ Server Component (default u App Router)
// /app/dashboard/page.tsx
import { prisma } from '@/lib/prisma'

export default async function DashboardPage() {
  // Direktan database pristup - nema API call!
  const stations = await prisma.station.findMany()
  
  return (
    <div>
      {stations.map(station => (
        <StationCard key={station.id} station={station} />
      ))}
    </div>
  )
}
```

**✅ Memo za skupe kalkulacije:**
```typescript
'use client'

import { useMemo } from 'react'

export function ExpensiveComponent({ data }) {
  const processedData = useMemo(() => {
    // Skupa operacija
    return data.map(item => complexCalculation(item))
  }, [data])  // Re-run samo ako se data promijeni
  
  return <div>{processedData}</div>
}
```

---

## 5.3. Image Optimization

**✅ Next.js Image component:**
```typescript
import Image from 'next/image'

// ✅ Automatska optimizacija
<Image
  src="/pumpa-logo.png"
  alt="Pumpa Logo"
  width={200}
  height={100}
  priority  // LCP image
  placeholder="blur"
/>

// ✅ Remote images
<Image
  src="https://example.com/image.jpg"
  alt="Remote"
  width={400}
  height={300}
  loader={({ src, width, quality }) => {
    return `${src}?w=${width}&q=${quality || 75}`
  }}
/>
```

---

## 5.4. Bundle Size Optimization

**✅ Dynamic imports za large libraries:**
```typescript
// ❌ LOŠE - Import heavy library na vrhu
import * as XLSX from 'xlsx'

// ✅ DOBRO - Dynamic import
export async function exportToExcel(data: any[]) {
  const XLSX = await import('xlsx')
  const wb = XLSX.utils.book_new()
  // ... export logic
}

// ✅ React komponente
const HeavyChart = dynamic(() => import('@/components/HeavyChart'), {
  loading: () => <p>Loading chart...</p>,
  ssr: false  // Skip server-side rendering
})
```

---

# 6. 🧪 Testing Best Practices

## 6.1. Unit Testing Setup

**✅ Jest + React Testing Library:**
```typescript
// /src/__tests__/components/KPICard.test.tsx
import { render, screen } from '@testing-library/react'
import KPICard from '@/components/KPICard'

describe('KPICard', () => {
  it('renders KPI value correctly', () => {
    render(
      <KPICard 
        title="DIO" 
        value={45} 
        unit="dana" 
        benchmark="good" 
      />
    )
    
    expect(screen.getByText('DIO')).toBeInTheDocument()
    expect(screen.getByText('45')).toBeInTheDocument()
    expect(screen.getByText('dana')).toBeInTheDocument()
  })
  
  it('shows correct benchmark color', () => {
    const { container } = render(
      <KPICard 
        title="DIO" 
        value={45} 
        unit="dana" 
        benchmark="good" 
      />
    )
    
    expect(container.querySelector('.bg-green-100')).toBeInTheDocument()
  })
})
```

---

## 6.2. API Testing

**✅ Python pytest:**
```python
# /python-analytics/tests/test_kpi_service.py
import pytest
from app.services.kpi_service import KPIService
from datetime import datetime, timedelta

@pytest.fixture
def db_session():
    # Setup test database
    pass

def test_calculate_dio(db_session):
    kpi_service = KPIService(db_session)
    
    station_id = "test-station-1"
    end_date = datetime.now()
    start_date = end_date - timedelta(days=365)
    
    dio = kpi_service.calculate_dio(station_id, start_date, end_date)
    
    assert dio is not None
    assert isinstance(dio, float)
    assert dio > 0
    assert dio < 365  # Sanity check
```

---

# 7. 📦 Deployment Best Practices

## 7.1. Docker Optimization

**✅ Multi-stage Dockerfile za Next.js:**
```dockerfile
# Dockerfile
FROM node:18-alpine AS base

# Dependencies
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Builder
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

# Runner
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

**✅ Python FastAPI Dockerfile:**
```dockerfile
# Dockerfile
FROM python:3.10-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Non-root user
RUN useradd -m -u 1000 appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

---

## 7.2. Environment-Specific Configs

**✅ .env struktura po okruženju:**
```bash
# .env.development
DATABASE_URL="postgresql://localhost:5432/dev_db"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_ANALYTICS_API_URL="http://localhost:8000"

# .env.production
DATABASE_URL="postgresql://prod-server:5432/prod_db"
NEXTAUTH_URL="https://analytics.yourdomain.com"
NEXT_PUBLIC_ANALYTICS_API_URL="https://api.analytics.yourdomain.com"
```

---

## 7.3. Health Checks

**✅ Next.js health endpoint:**
```typescript
// /src/app/api/health/route.ts
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`
    
    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'up',
        api: 'up'
      }
    })
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        error: 'Database connection failed'
      },
      { status: 503 }
    )
  }
}
```

**✅ Python health check:**
```python
@app.get("/health")
async def health_check():
    try:
        # Test database
        db = SessionLocal()
        db.execute("SELECT 1")
        db.close()
        
        return {
            "status": "healthy",
            "timestamp": datetime.now().isoformat(),
            "services": {
                "database": "up",
                "api": "up"
            }
        }
    except Exception as e:
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy",
                "error": str(e)
            }
        )
```

---

# 8. 📊 Monitoring & Logging

## 8.1. Structured Logging

**✅ Next.js logging sa winston:**
```typescript
// /src/lib/logger.ts
import winston from 'winston'

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'analytics-api' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
})

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }))
}

// Korištenje
logger.info('User logged in', { userId, email })
logger.error('Database error', { error, query })
```

---

# 9. 📋 Checklist za Production

## Pre-Deployment Checklist:

### Security
- [ ] Svi `.env` fajlovi u `.gitignore`
- [ ] NEXTAUTH_SECRET generisan sa `openssl rand -base64 32`
- [ ] Database credentials jaki i sigurni
- [ ] CORS properly configured
- [ ] Security headers dodati
- [ ] Rate limiting implementiran
- [ ] Input validation na svim endpoints
- [ ] SQL injection protection
- [ ] XSS protection

### Performance
- [ ] Database indeksi optimizirani
- [ ] Prisma singleton pattern
- [ ] Connection pooling konfigurisan
- [ ] Image optimization
- [ ] Bundle size optimiziran
- [ ] Caching implementiran (Redis)

### Reliability
- [ ] Error handling implementiran
- [ ] Logging konfigurisan
- [ ] Health check endpoints
- [ ] Database backup strategija
- [ ] Monitoring setup (Sentry, DataDog)

### Testing
- [ ] Unit tests napisani
- [ ] Integration tests
- [ ] Load testing izvršen
- [ ] Security audit

---

# 🎯 Zaključak

Ovaj dokument pokriva:
- ✅ Prisma best practices (singleton, pooling, transactions)
- ✅ NextAuth security (password hashing, RBAC, session management)
- ✅ Python FastAPI optimization (async, caching, validation)
- ✅ General security (SQL injection, XSS, CORS, CSRF)
- ✅ Performance optimization (queries, React, images)
- ✅ Testing strategies
- ✅ Deployment best practices
- ✅ Monitoring & logging

**Pravilo broj 1:** Sigurnost i performance nisu "nice to have" - oni su **obavezni** od prvog dana!

---

**📁 Fajl:** `best_practices_security.md`  
**Verzija:** 1.0  
**Datum:** 2024
