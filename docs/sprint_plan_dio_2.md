# 🚀 SPRINT PLAN - DIO 2: Analytics & KPI Engine
## Analitički Sistem za Upravljanje Likvidnošću i Zalihama - Benzinske Pumpe

---

# 📋 Pregled DIO 2

**Obuhvata:** Sprint 4 - Sprint 11  
**Trajanje:** ~10-14 sedmica  
**Fokus:** Station Profiles, CRUD operacije, Python Analytics Service, KPI Engine, Dashboardi, Forecasting

---

# 🏃 SPRINT 4: Station Profiles & Core CRUD Operations
**Trajanje:** 7-10 dana  
**Cilj:** Implementirati kompletne CRUD operacije za pumpe, proizvode, prodaju i zalihe

---

## 📝 Task Lista

### Task 4.1: Station API - CRUD Endpoints (3h)
**Opis:** Kreirati API endpoints za upravljanje pumpama

**Kreiraj `/src/app/api/stations/route.ts`:**
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Validation schema
const stationSchema = z.object({
  naziv: z.string().min(1, "Naziv je obavezan"),
  lokacija: z.string().min(1, "Lokacija je obavezna"),
  tip: z.enum(['pumpa', 'pumpa+shop', 'samo_shop']),
  aktivna: z.boolean().default(true),
  latitude: z.number().optional(),
  longitude: z.number().optional()
})

// GET - Lista svih pumpi
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const stations = await prisma.station.findMany({
      where: {
        companyId: session.user.companyId
      },
      include: {
        _count: {
          select: {
            products: true,
            sales: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ stations })
  } catch (error) {
    console.error('Error fetching stations:', error)
    return NextResponse.json(
      { error: 'Greška prilikom učitavanja pumpi' },
      { status: 500 }
    )
  }
}

// POST - Kreiranje nove pumpe
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = stationSchema.parse(body)

    const station = await prisma.station.create({
      data: {
        ...validatedData,
        companyId: session.user.companyId
      }
    })

    return NextResponse.json({ station }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validacijska greška', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error creating station:', error)
    return NextResponse.json(
      { error: 'Greška prilikom kreiranja pumpe' },
      { status: 500 }
    )
  }
}
```

**Kreiraj `/src/app/api/stations/[id]/route.ts`:**
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const stationSchema = z.object({
  naziv: z.string().min(1).optional(),
  lokacija: z.string().min(1).optional(),
  tip: z.enum(['pumpa', 'pumpa+shop', 'samo_shop']).optional(),
  aktivna: z.boolean().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional()
})

// GET - Pojedinačna pumpa
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const station = await prisma.station.findFirst({
      where: {
        id: params.id,
        companyId: session.user.companyId
      },
      include: {
        products: {
          include: {
            product: {
              include: {
                category: true
              }
            }
          }
        },
        _count: {
          select: {
            sales: true,
            inventorySnapshots: true
          }
        }
      }
    })

    if (!station) {
      return NextResponse.json(
        { error: 'Pumpa nije pronađena' },
        { status: 404 }
      )
    }

    return NextResponse.json({ station })
  } catch (error) {
    console.error('Error fetching station:', error)
    return NextResponse.json(
      { error: 'Greška prilikom učitavanja pumpe' },
      { status: 500 }
    )
  }
}

// PUT - Ažuriranje pumpe
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = stationSchema.parse(body)

    const station = await prisma.station.updateMany({
      where: {
        id: params.id,
        companyId: session.user.companyId
      },
      data: validatedData
    })

    if (station.count === 0) {
      return NextResponse.json(
        { error: 'Pumpa nije pronađena' },
        { status: 404 }
      )
    }

    const updatedStation = await prisma.station.findUnique({
      where: { id: params.id }
    })

    return NextResponse.json({ station: updatedStation })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validacijska greška', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error updating station:', error)
    return NextResponse.json(
      { error: 'Greška prilikom ažuriranja pumpe' },
      { status: 500 }
    )
  }
}

// DELETE - Brisanje pumpe
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.station.deleteMany({
      where: {
        id: params.id,
        companyId: session.user.companyId
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting station:', error)
    return NextResponse.json(
      { error: 'Greška prilikom brisanja pumpe' },
      { status: 500 }
    )
  }
}
```

**Acceptance Criteria:**
- ✅ GET /api/stations - lista pumpi
- ✅ GET /api/stations/:id - pojedinačna pumpa
- ✅ POST /api/stations - kreiranje
- ✅ PUT /api/stations/:id - ažuriranje
- ✅ DELETE /api/stations/:id - brisanje
- ✅ Validation sa Zod
- ✅ Company scoping (multi-tenant)

---

### Task 4.2: Products API - CRUD Endpoints (3h)
**Opis:** Kreirati API endpoints za upravljanje proizvodima

**Kreiraj `/src/app/api/products/route.ts`:**
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const productSchema = z.object({
  sifra: z.string().min(1, "Šifra je obavezna"),
  barkod: z.string().optional(),
  naziv: z.string().min(1, "Naziv je obavezan"),
  categoryId: z.string(),
  jedinicaMjere: z.string(),
  opis: z.string().optional(),
  aktivanProizvod: z.boolean().default(true)
})

// GET - Lista svih proizvoda
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId')
    const search = searchParams.get('search')

    const where: any = {}

    if (categoryId) {
      where.categoryId = categoryId
    }

    if (search) {
      where.OR = [
        { naziv: { contains: search, mode: 'insensitive' } },
        { sifra: { contains: search, mode: 'insensitive' } },
        { barkod: { contains: search, mode: 'insensitive' } }
      ]
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        _count: {
          select: {
            stationProducts: true
          }
        }
      },
      orderBy: {
        naziv: 'asc'
      }
    })

    return NextResponse.json({ products })
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { error: 'Greška prilikom učitavanja proizvoda' },
      { status: 500 }
    )
  }
}

// POST - Kreiranje novog proizvoda
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = productSchema.parse(body)

    // Provjera duplikata šifre
    const existing = await prisma.product.findUnique({
      where: { sifra: validatedData.sifra }
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Proizvod sa ovom šifrom već postoji' },
        { status: 400 }
      )
    }

    const product = await prisma.product.create({
      data: validatedData,
      include: {
        category: true
      }
    })

    return NextResponse.json({ product }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validacijska greška', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error creating product:', error)
    return NextResponse.json(
      { error: 'Greška prilikom kreiranja proizvoda' },
      { status: 500 }
    )
  }
}
```

**Kreiraj `/src/app/api/products/[id]/route.ts`:**
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const productSchema = z.object({
  sifra: z.string().min(1).optional(),
  barkod: z.string().optional(),
  naziv: z.string().min(1).optional(),
  categoryId: z.string().optional(),
  jedinicaMjere: z.string().optional(),
  opis: z.string().optional(),
  aktivanProizvod: z.boolean().optional()
})

// GET - Pojedinačni proizvod
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        category: true,
        stationProducts: {
          include: {
            station: true
          }
        }
      }
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Proizvod nije pronađen' },
        { status: 404 }
      )
    }

    return NextResponse.json({ product })
  } catch (error) {
    console.error('Error fetching product:', error)
    return NextResponse.json(
      { error: 'Greška prilikom učitavanja proizvoda' },
      { status: 500 }
    )
  }
}

// PUT - Ažuriranje proizvoda
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validatedData = productSchema.parse(body)

    const product = await prisma.product.update({
      where: { id: params.id },
      data: validatedData,
      include: {
        category: true
      }
    })

    return NextResponse.json({ product })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validacijska greška', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error updating product:', error)
    return NextResponse.json(
      { error: 'Greška prilikom ažuriranja proizvoda' },
      { status: 500 }
    )
  }
}

// DELETE - Brisanje proizvoda
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.product.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting product:', error)
    return NextResponse.json(
      { error: 'Greška prilikom brisanja proizvoda' },
      { status: 500 }
    )
  }
}
```

**Acceptance Criteria:**
- ✅ CRUD operacije za proizvode
- ✅ Filtriranje po kategoriji
- ✅ Search funkcionalnost
- ✅ Validacija duplikata

---

### Task 4.3: Station Profile Page (4h)
**Opis:** Kreirati detaljnu stranicu za pojedinačnu pumpu

**Kreiraj `/src/app/(dashboard)/dashboard/stations/[id]/page.tsx`:**
```typescript
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { 
  MapPin, 
  Package, 
  TrendingUp, 
  AlertCircle,
  Edit,
  Activity
} from 'lucide-react'

async function getStation(id: string, companyId: string) {
  const station = await prisma.station.findFirst({
    where: {
      id,
      companyId
    },
    include: {
      products: {
        include: {
          product: {
            include: {
              category: true
            }
          }
        }
      },
      _count: {
        select: {
          sales: true,
          inventorySnapshots: true,
          purchaseOrders: true
        }
      }
    }
  })

  return station
}

export default async function StationProfilePage({ 
  params 
}: { 
  params: { id: string } 
}) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.companyId) {
    return notFound()
  }

  const station = await getStation(params.id, session.user.companyId)

  if (!station) {
    return notFound()
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{station.naziv}</h1>
          <div className="mt-2 flex items-center gap-2 text-gray-600">
            <MapPin className="h-4 w-4" />
            <span>{station.lokacija}</span>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Edit className="h-4 w-4" />
          Uredi
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Aktivni Proizvodi
                  </dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {station.products.length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Ukupno Transakcija
                  </dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {station._count.sales.toLocaleString()}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Activity className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Inventure
                  </dt>
                  <dd className="text-2xl font-semibold text-gray-900">
                    {station._count.inventorySnapshots}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertCircle className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Status
                  </dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    {station.aktivna ? (
                      <span className="text-green-600">Aktivna</span>
                    ) : (
                      <span className="text-red-600">Neaktivna</span>
                    )}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Proizvodi */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Proizvodi na pumpi
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Šifra
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Naziv
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Kategorija
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nabavna Cijena
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Prodajna Cijena
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Marža %
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {station.products.map((sp) => {
                const margin = ((Number(sp.prodajnaCijena) - Number(sp.nabavnaCijena)) / Number(sp.prodajnaCijena) * 100)
                
                return (
                  <tr key={sp.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {sp.product.sifra}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {sp.product.naziv}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {sp.product.category.naziv}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {Number(sp.nabavnaCijena).toFixed(2)} KM
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {Number(sp.prodajnaCijena).toFixed(2)} KM
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                      <span className={`font-medium ${margin > 20 ? 'text-green-600' : margin > 10 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {margin.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
```

**Acceptance Criteria:**
- ✅ Station profile page prikazana
- ✅ Osnovne statistike prikazane
- ✅ Lista proizvoda sa cijenama i maržama
- ✅ Responsive design

---

### Task 4.4: Stations List Page (3h)
**Opis:** Kreirati stranicu sa listom svih pumpi

**Kreiraj `/src/app/(dashboard)/dashboard/stations/page.tsx`:**
```typescript
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import Link from 'next/link'
import { MapPin, Package, TrendingUp, Plus } from 'lucide-react'

async function getStations(companyId: string) {
  const stations = await prisma.station.findMany({
    where: {
      companyId
    },
    include: {
      _count: {
        select: {
          products: true,
          sales: true
        }
      }
    },
    orderBy: {
      naziv: 'asc'
    }
  })

  return stations
}

export default async function StationsPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.companyId) {
    return <div>Unauthorized</div>
  }

  const stations = await getStations(session.user.companyId)

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pumpe</h1>
          <p className="mt-2 text-gray-600">
            Upravljajte vašim benzinskim pumpama i prodajnim mjestima
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus className="h-4 w-4" />
          Nova Pumpa
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stations.map((station) => (
          <Link
            key={station.id}
            href={`/dashboard/stations/${station.id}`}
            className="block bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {station.naziv}
                </h3>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    station.aktivna
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {station.aktivna ? 'Aktivna' : 'Neaktivna'}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                <MapPin className="h-4 w-4" />
                <span className="truncate">{station.lokacija}</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Package className="h-4 w-4" />
                    <span>Proizvodi</span>
                  </div>
                  <span className="font-medium text-gray-900">
                    {station._count.products}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <TrendingUp className="h-4 w-4" />
                    <span>Transakcije</span>
                  </div>
                  <span className="font-medium text-gray-900">
                    {station._count.sales.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <span className="text-xs text-gray-500">
                  Tip: {station.tip}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {stations.length === 0 && (
        <div className="bg-white shadow rounded-lg p-12 text-center">
          <MapPin className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">
            Nema pumpi
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Počnite dodavanjem vaše prve pumpe
          </p>
          <button className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Plus className="h-4 w-4" />
            Dodaj Pumpu
          </button>
        </div>
      )}
    </div>
  )
}
```

**Acceptance Criteria:**
- ✅ Lista pumpi prikazana
- ✅ Grid layout responsive
- ✅ Link na pojedinačnu pumpu
- ✅ Empty state za praznu listu

---

## 🎯 Sprint 4 - Definition of Done
- ✅ CRUD API za pumpe
- ✅ CRUD API za proizvode
- ✅ Station profile page
- ✅ Stations list page
- ✅ Multi-tenant security

---

# 🏃 SPRINT 5: Python Analytics Service - Basic Setup
**Trajanje:** 7-10 dana  
**Cilj:** Postaviti Python FastAPI service i implementirati osnovne KPI kalkulacije

---

## 📝 Task Lista

### Task 5.1: Python Service - Database Connection (2h)
**Opis:** Postaviti SQLAlchemy konekciju sa PostgreSQL

**Kreiraj `/python-analytics/app/database.py`:**
```python
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:password@localhost:5432/analytics_db")

# Kreiraj engine
engine = create_engine(DATABASE_URL)

# Session maker
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class za modele
Base = declarative_base()

# Dependency za FastAPI
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

**Kreiraj `/python-analytics/app/models.py`:**
```python
from sqlalchemy import Column, String, Numeric, DateTime, Boolean, Integer, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base

class Station(Base):
    __tablename__ = "stations"
    
    id = Column(String, primary_key=True)
    companyId = Column("companyId", String, ForeignKey("companies.id"))
    naziv = Column(String)
    lokacija = Column(String)
    aktivna = Column(Boolean)
    
    sales = relationship("Sale", back_populates="station")

class Sale(Base):
    __tablename__ = "sales"
    
    id = Column(String, primary_key=True)
    stationId = Column("stationId", String, ForeignKey("stations.id"))
    datumVrijeme = Column("datumVrijeme", DateTime)
    ukupnoIznos = Column("ukupnoIznos", Numeric)
    ukupnoCOGS = Column("ukupnoCOGS", Numeric)
    nacinPlacanja = Column("nacinPlacanja", String)
    
    station = relationship("Station", back_populates="sales")
    items = relationship("SaleItem", back_populates="sale")

class SaleItem(Base):
    __tablename__ = "sale_items"
    
    id = Column(String, primary_key=True)
    saleId = Column("saleId", String, ForeignKey("sales.id"))
    productId = Column("productId", String, ForeignKey("products.id"))
    kolicina = Column(Numeric)
    cijena = Column(Numeric)
    nabavnaCijena = Column("nabavnaCijena", Numeric)
    ukupnoIznos = Column("ukupnoIznos", Numeric)
    ukupnoCOGS = Column("ukupnoCOGS", Numeric)
    
    sale = relationship("Sale", back_populates="items")
    product = relationship("Product")

class Product(Base):
    __tablename__ = "products"
    
    id = Column(String, primary_key=True)
    sifra = Column(String)
    naziv = Column(String)
    categoryId = Column("categoryId", String)

class InventorySnapshot(Base):
    __tablename__ = "inventory_snapshots"
    
    id = Column(String, primary_key=True)
    stationId = Column("stationId", String, ForeignKey("stations.id"))
    datum = Column(DateTime)
    items = relationship("InventoryItem", back_populates="snapshot")

class InventoryItem(Base):
    __tablename__ = "inventory_items"
    
    id = Column(String, primary_key=True)
    snapshotId = Column("snapshotId", String, ForeignKey("inventory_snapshots.id"))
    productId = Column("productId", String, ForeignKey("products.id"))
    kolicina = Column(Numeric)
    nabavnaCijena = Column("nabavnaCijena", Numeric)
    ukupnaVrijednost = Column("ukupnaVrijednost", Numeric)
    
    snapshot = relationship("InventorySnapshot", back_populates="items")
```

**Acceptance Criteria:**
- ✅ SQLAlchemy konekcija radi
- ✅ Modeli definirani
- ✅ Database session dependency

---

### Task 5.2: KPI Service - Osnovne Metrike (4h)
**Opis:** Implementirati service klasu za izračunavanje osnovnih KPI-jeva

**Kreiraj `/python-analytics/app/services/kpi_service.py`:**
```python
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from decimal import Decimal
from typing import Dict, Optional
from ..models import Sale, SaleItem, InventorySnapshot, InventoryItem

class KPIService:
    def __init__(self, db: Session):
        self.db = db
    
    def calculate_sales_metrics(
        self, 
        station_id: str, 
        start_date: datetime, 
        end_date: datetime
    ) -> Dict:
        """Izračunaj metrike prodaje za određeni period"""
        
        # Ukupna prodaja
        result = self.db.query(
            func.sum(Sale.ukupnoIznos).label('total_sales'),
            func.sum(Sale.ukupnoCOGS).label('total_cogs'),
            func.count(Sale.id).label('transaction_count')
        ).filter(
            Sale.stationId == station_id,
            Sale.datumVrijeme >= start_date,
            Sale.datumVrijeme <= end_date
        ).first()
        
        total_sales = float(result.total_sales or 0)
        total_cogs = float(result.total_cogs or 0)
        transaction_count = result.transaction_count or 0
        
        # Bruto marža
        gross_margin = total_sales - total_cogs
        gross_margin_percent = (gross_margin / total_sales * 100) if total_sales > 0 else 0
        
        # Prosječna transakcija
        avg_transaction = total_sales / transaction_count if transaction_count > 0 else 0
        
        return {
            'total_sales': round(total_sales, 2),
            'total_cogs': round(total_cogs, 2),
            'gross_margin': round(gross_margin, 2),
            'gross_margin_percent': round(gross_margin_percent, 2),
            'transaction_count': transaction_count,
            'avg_transaction_value': round(avg_transaction, 2)
        }
    
    def calculate_dio(
        self, 
        station_id: str, 
        start_date: datetime, 
        end_date: datetime
    ) -> Optional[float]:
        """
        DIO - Dani Vezanih Zaliha (Days Inventory Outstanding)
        Formula: (Prosječne zalihe / COGS) × 365
        """
        
        # Prosječne zalihe
        snapshots = self.db.query(
            func.sum(InventoryItem.ukupnaVrijednost).label('total_value')
        ).join(
            InventorySnapshot,
            InventoryItem.snapshotId == InventorySnapshot.id
        ).filter(
            InventorySnapshot.stationId == station_id,
            InventorySnapshot.datum >= start_date,
            InventorySnapshot.datum <= end_date
        ).group_by(
            InventorySnapshot.id
        ).all()
        
        if not snapshots:
            return None
        
        avg_inventory = sum(float(s.total_value or 0) for s in snapshots) / len(snapshots)
        
        # COGS za period
        cogs_result = self.db.query(
            func.sum(Sale.ukupnoCOGS)
        ).filter(
            Sale.stationId == station_id,
            Sale.datumVrijeme >= start_date,
            Sale.datumVrijeme <= end_date
        ).scalar()
        
        total_cogs = float(cogs_result or 0)
        
        if total_cogs == 0:
            return None
        
        # DIO kalkulacija
        days_in_period = (end_date - start_date).days
        daily_cogs = total_cogs / days_in_period if days_in_period > 0 else 0
        
        if daily_cogs == 0:
            return None
        
        dio = avg_inventory / daily_cogs
        
        return round(dio, 2)
    
    def calculate_inventory_turnover(
        self,
        station_id: str,
        start_date: datetime,
        end_date: datetime
    ) -> Optional[float]:
        """
        Obrt Zaliha (Inventory Turnover)
        Formula: COGS / Prosječne zalihe
        """
        
        dio = self.calculate_dio(station_id, start_date, end_date)
        
        if dio is None or dio == 0:
            return None
        
        days_in_period = (end_date - start_date).days
        turnover = days_in_period / dio
        
        return round(turnover, 2)
    
    def calculate_gross_margin_by_product(
        self,
        station_id: str,
        start_date: datetime,
        end_date: datetime,
        limit: int = 10
    ) -> list:
        """Bruto marža po proizvodu - TOP N"""
        
        results = self.db.query(
            SaleItem.productId,
            func.sum(SaleItem.ukupnoIznos).label('total_sales'),
            func.sum(SaleItem.ukupnoCOGS).label('total_cogs'),
            func.sum(SaleItem.kolicina).label('total_quantity')
        ).join(
            Sale,
            SaleItem.saleId == Sale.id
        ).filter(
            Sale.stationId == station_id,
            Sale.datumVrijeme >= start_date,
            Sale.datumVrijeme <= end_date
        ).group_by(
            SaleItem.productId
        ).order_by(
            func.sum(SaleItem.ukupnoIznos).desc()
        ).limit(limit).all()
        
        products = []
        for result in results:
            total_sales = float(result.total_sales or 0)
            total_cogs = float(result.total_cogs or 0)
            margin = total_sales - total_cogs
            margin_percent = (margin / total_sales * 100) if total_sales > 0 else 0
            
            products.append({
                'product_id': result.productId,
                'total_sales': round(total_sales, 2),
                'total_cogs': round(total_cogs, 2),
                'gross_margin': round(margin, 2),
                'gross_margin_percent': round(margin_percent, 2),
                'total_quantity': float(result.total_quantity or 0)
            })
        
        return products
    
    def calculate_dead_stock(
        self,
        station_id: str,
        days_threshold: int = 90
    ) -> list:
        """
        Mrtve Zalihe (Dead Stock)
        Proizvodi koji nisu imali prodaju u zadnjih X dana
        """
        
        cutoff_date = datetime.now() - timedelta(days=days_threshold)
        
        # Najnoviji inventory snapshot
        latest_snapshot = self.db.query(InventorySnapshot).filter(
            InventorySnapshot.stationId == station_id
        ).order_by(
            InventorySnapshot.datum.desc()
        ).first()
        
        if not latest_snapshot:
            return []
        
        # Proizvodi sa zalihama
        inventory_items = self.db.query(InventoryItem).filter(
            InventoryItem.snapshotId == latest_snapshot.id,
            InventoryItem.kolicina > 0
        ).all()
        
        dead_stock = []
        
        for item in inventory_items:
            # Provjeri da li je imao prodaju
            last_sale = self.db.query(Sale).join(
                SaleItem,
                Sale.id == SaleItem.saleId
            ).filter(
                Sale.stationId == station_id,
                SaleItem.productId == item.productId,
                Sale.datumVrijeme >= cutoff_date
            ).first()
            
            if not last_sale:
                # Nema prodaje = dead stock
                dead_stock.append({
                    'product_id': item.productId,
                    'quantity': float(item.kolicina),
                    'value': float(item.ukupnaVrijednost),
                    'days_without_sale': days_threshold
                })
        
        return dead_stock
```

**Acceptance Criteria:**
- ✅ Sales metrics kalkulacija
- ✅ DIO kalkulacija
- ✅ Inventory turnover
- ✅ Gross margin po proizvodu
- ✅ Dead stock detekcija

---

### Task 5.3: FastAPI Endpoints - KPI API (3h)
**Opis:** Kreirati REST API endpoints za pristup KPI-jevima

**Kreiraj `/python-analytics/app/api/kpi.py`:**
```python
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
from ..database import get_db
from ..services.kpi_service import KPIService

router = APIRouter(prefix="/api/kpi", tags=["KPI"])

@router.get("/sales-metrics/{station_id}")
async def get_sales_metrics(
    station_id: str,
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Osnovne metrike prodaje
    
    Parametri:
    - station_id: ID pumpe
    - start_date: Početni datum (YYYY-MM-DD)
    - end_date: Krajnji datum (YYYY-MM-DD)
    """
    
    # Default period = zadnjih 30 dana
    if not end_date:
        end_date = datetime.now()
    else:
        end_date = datetime.fromisoformat(end_date)
    
    if not start_date:
        start_date = end_date - timedelta(days=30)
    else:
        start_date = datetime.fromisoformat(start_date)
    
    kpi_service = KPIService(db)
    metrics = kpi_service.calculate_sales_metrics(station_id, start_date, end_date)
    
    return {
        "station_id": station_id,
        "period": {
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat()
        },
        "metrics": metrics
    }

@router.get("/dio/{station_id}")
async def get_dio(
    station_id: str,
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """
    DIO - Dani Vezanih Zaliha (Days Inventory Outstanding)
    
    Pokazuje koliko dana u prosjeku novac ostaje "zakljucčan" u zalihama
    """
    
    if not end_date:
        end_date = datetime.now()
    else:
        end_date = datetime.fromisoformat(end_date)
    
    if not start_date:
        start_date = end_date - timedelta(days=365)  # Godina unazad
    else:
        start_date = datetime.fromisoformat(start_date)
    
    kpi_service = KPIService(db)
    dio = kpi_service.calculate_dio(station_id, start_date, end_date)
    
    if dio is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za kalkulaciju DIO"
        )
    
    return {
        "station_id": station_id,
        "kpi_name": "DIO - Dani Vezanih Zaliha",
        "kpi_name_en": "Days Inventory Outstanding",
        "value": dio,
        "unit": "dana",
        "period": {
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat()
        },
        "interpretation": {
            "description": "Prosječan broj dana koliko novac ostaje vezan u zalihama",
            "lower_is_better": True,
            "benchmark": {
                "excellent": "< 30 dana",
                "good": "30-45 dana",
                "average": "45-60 dana",
                "poor": "> 60 dana"
            }
        }
    }

@router.get("/inventory-turnover/{station_id}")
async def get_inventory_turnover(
    station_id: str,
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Obrt Zaliha (Inventory Turnover)
    
    Pokazuje koliko puta godišnje se zalihe potpuno obrnu
    """
    
    if not end_date:
        end_date = datetime.now()
    else:
        end_date = datetime.fromisoformat(end_date)
    
    if not start_date:
        start_date = end_date - timedelta(days=365)
    else:
        start_date = datetime.fromisoformat(start_date)
    
    kpi_service = KPIService(db)
    turnover = kpi_service.calculate_inventory_turnover(station_id, start_date, end_date)
    
    if turnover is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za kalkulaciju obrta zaliha"
        )
    
    return {
        "station_id": station_id,
        "kpi_name": "Obrt Zaliha",
        "kpi_name_en": "Inventory Turnover",
        "value": turnover,
        "unit": "puta godišnje",
        "period": {
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat()
        },
        "interpretation": {
            "description": "Koliko puta godišnje se zalihe potpuno obrnu (prodaju i obnavljaju)",
            "higher_is_better": True,
            "benchmark": {
                "excellent": "> 12 puta",
                "good": "8-12 puta",
                "average": "4-8 puta",
                "poor": "< 4 puta"
            }
        }
    }

@router.get("/gross-margin/{station_id}")
async def get_gross_margin_by_product(
    station_id: str,
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    """
    Bruto Marža po Proizvodu (TOP N)
    """
    
    if not end_date:
        end_date = datetime.now()
    else:
        end_date = datetime.fromisoformat(end_date)
    
    if not start_date:
        start_date = end_date - timedelta(days=30)
    else:
        start_date = datetime.fromisoformat(start_date)
    
    kpi_service = KPIService(db)
    products = kpi_service.calculate_gross_margin_by_product(
        station_id, start_date, end_date, limit
    )
    
    return {
        "station_id": station_id,
        "period": {
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat()
        },
        "products": products
    }

@router.get("/dead-stock/{station_id}")
async def get_dead_stock(
    station_id: str,
    days_threshold: int = Query(90, ge=30, le=365),
    db: Session = Depends(get_db)
):
    """
    Mrtve Zalihe (Dead Stock)
    
    Proizvodi koji nisu imali prodaju u zadnjih X dana
    """
    
    kpi_service = KPIService(db)
    dead_stock = kpi_service.calculate_dead_stock(station_id, days_threshold)
    
    total_value = sum(item['value'] for item in dead_stock)
    
    return {
        "station_id": station_id,
        "days_threshold": days_threshold,
        "dead_stock_items": dead_stock,
        "total_items": len(dead_stock),
        "total_value": round(total_value, 2),
        "recommendation": "Razmotrite redistribuciju, promo akcije ili povrat dobavljaču"
    }
```

**Dodaj u `/python-analytics/app/main.py`:**
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api import kpi

app = FastAPI(title="Analytics Service", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Uključi KPI router
app.include_router(kpi.router)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "analytics"}
```

**Acceptance Criteria:**
- ✅ KPI API endpoints rade
- ✅ Sales metrics endpoint
- ✅ DIO endpoint
- ✅ Inventory turnover endpoint
- ✅ Gross margin endpoint
- ✅ Dead stock endpoint
- ✅ Validacija parametara
- ✅ Error handling

---

### Task 5.4: Next.js - Python Service Client (2h)
**Opis:** Kreirati client funkcije za pozivanje Python API-ja iz Next.js

**Kreiraj `/src/lib/analytics-client.ts`:**
```typescript
const ANALYTICS_API_URL = process.env.NEXT_PUBLIC_ANALYTICS_API_URL || 'http://localhost:8000'

export interface SalesMetrics {
  total_sales: number
  total_cogs: number
  gross_margin: number
  gross_margin_percent: number
  transaction_count: number
  avg_transaction_value: number
}

export interface KPIResponse<T> {
  station_id: string
  kpi_name?: string
  value?: number
  unit?: string
  period: {
    start_date: string
    end_date: string
  }
  metrics?: T
  interpretation?: {
    description: string
    lower_is_better?: boolean
    higher_is_better?: boolean
    benchmark: Record<string, string>
  }
}

export class AnalyticsClient {
  private baseUrl: string

  constructor(baseUrl: string = ANALYTICS_API_URL) {
    this.baseUrl = baseUrl
  }

  async getSalesMetrics(
    stationId: string,
    startDate?: string,
    endDate?: string
  ): Promise<KPIResponse<SalesMetrics>> {
    const params = new URLSearchParams()
    if (startDate) params.append('start_date', startDate)
    if (endDate) params.append('end_date', endDate)

    const response = await fetch(
      `${this.baseUrl}/api/kpi/sales-metrics/${stationId}?${params}`
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch sales metrics: ${response.statusText}`)
    }

    return response.json()
  }

  async getDIO(
    stationId: string,
    startDate?: string,
    endDate?: string
  ): Promise<KPIResponse<any>> {
    const params = new URLSearchParams()
    if (startDate) params.append('start_date', startDate)
    if (endDate) params.append('end_date', endDate)

    const response = await fetch(
      `${this.baseUrl}/api/kpi/dio/${stationId}?${params}`
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch DIO: ${response.statusText}`)
    }

    return response.json()
  }

  async getInventoryTurnover(
    stationId: string,
    startDate?: string,
    endDate?: string
  ): Promise<KPIResponse<any>> {
    const params = new URLSearchParams()
    if (startDate) params.append('start_date', startDate)
    if (endDate) params.append('end_date', endDate)

    const response = await fetch(
      `${this.baseUrl}/api/kpi/inventory-turnover/${stationId}?${params}`
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch inventory turnover: ${response.statusText}`)
    }

    return response.json()
  }

  async getGrossMarginByProduct(
    stationId: string,
    startDate?: string,
    endDate?: string,
    limit: number = 10
  ) {
    const params = new URLSearchParams()
    if (startDate) params.append('start_date', startDate)
    if (endDate) params.append('end_date', endDate)
    params.append('limit', limit.toString())

    const response = await fetch(
      `${this.baseUrl}/api/kpi/gross-margin/${stationId}?${params}`
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch gross margin: ${response.statusText}`)
    }

    return response.json()
  }

  async getDeadStock(
    stationId: string,
    daysThreshold: number = 90
  ) {
    const params = new URLSearchParams()
    params.append('days_threshold', daysThreshold.toString())

    const response = await fetch(
      `${this.baseUrl}/api/kpi/dead-stock/${stationId}?${params}`
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch dead stock: ${response.statusText}`)
    }

    return response.json()
  }
}

// Singleton instance
export const analyticsClient = new AnalyticsClient()
```

**Dodaj u `.env.local`:**
```env
NEXT_PUBLIC_ANALYTICS_API_URL=http://localhost:8000
```

**Acceptance Criteria:**
- ✅ Analytics client kreiran
- ✅ Type-safe funkcije
- ✅ Error handling
- ✅ Singleton pattern

---

## 🎯 Sprint 5 - Definition of Done
- ✅ Python service sa SQLAlchemy
- ✅ KPI Service implementiran
- ✅ FastAPI endpoints za KPI-jeve
- ✅ Next.js client za Python API
- ✅ Osnovni KPI-jevi: DIO, Turnover, Gross Margin, Dead Stock

---

# 🏃 SPRINT 6: Advanced KPI Calculations
**Trajanje:** 10-14 dana  
**Cilj:** Implementirati sve preostale ekonomske KPI-jeve (DSO, DPO, CCC, Cover Days, itd.)

---

## 📝 Task Lista

### Task 6.1: DSO & DPO Kalkulacija (4h)
**Opis:** Implementirati DSO i DPO metrike

**Dodaj u `/python-analytics/app/services/kpi_service.py`:**
```python
from ..models import Receivable, Payable

def calculate_dso(
    self,
    company_id: str,
    start_date: datetime,
    end_date: datetime
) -> Optional[float]:
    """
    DSO - Dani Naplate Potraživanja (Days Sales Outstanding)
    Formula: (Prosječna potraživanja / Ukupna prodaja) × 365
    """
    
    # Prosječna potraživanja
    receivables_at_start = self.db.query(
        func.sum(Receivable.iznos - Receivable.naplaceniIznos)
    ).filter(
        Receivable.companyId == company_id,
        Receivable.datumIzdavanja <= start_date,
        Receivable.status.in_(['otvoreno', 'djelimično_naplaćeno'])
    ).scalar() or 0
    
    receivables_at_end = self.db.query(
        func.sum(Receivable.iznos - Receivable.naplaceniIznos)
    ).filter(
        Receivable.companyId == company_id,
        Receivable.datumIzdavanja <= end_date,
        Receivable.status.in_(['otvoreno', 'djelimično_naplaćeno'])
    ).scalar() or 0
    
    avg_receivables = (float(receivables_at_start) + float(receivables_at_end)) / 2
    
    # Ukupna prodaja za period
    total_sales = self.db.query(
        func.sum(Sale.ukupnoIznos)
    ).filter(
        Sale.datumVrijeme >= start_date,
        Sale.datumVrijeme <= end_date
    ).scalar() or 0
    
    total_sales = float(total_sales)
    
    if total_sales == 0:
        return None
    
    days_in_period = (end_date - start_date).days
    daily_sales = total_sales / days_in_period if days_in_period > 0 else 0
    
    if daily_sales == 0:
        return None
    
    dso = avg_receivables / daily_sales
    
    return round(dso, 2)

def calculate_dpo(
    self,
    company_id: str,
    start_date: datetime,
    end_date: datetime
) -> Optional[float]:
    """
    DPO - Dani Odgode Plaćanja Obaveza (Days Payables Outstanding)
    Formula: (Prosječne obaveze / COGS) × 365
    """
    
    # Prosječne obaveze
    payables_at_start = self.db.query(
        func.sum(Payable.iznos - Payable.placeniIznos)
    ).filter(
        Payable.companyId == company_id,
        Payable.datumIzdavanja <= start_date,
        Payable.status.in_(['otvoreno', 'djelimično_plaćeno'])
    ).scalar() or 0
    
    payables_at_end = self.db.query(
        func.sum(Payable.iznos - Payable.placeniIznos)
    ).filter(
        Payable.companyId == company_id,
        Payable.datumIzdavanja <= end_date,
        Payable.status.in_(['otvoreno', 'djelimično_plaćeno'])
    ).scalar() or 0
    
    avg_payables = (float(payables_at_start) + float(payables_at_end)) / 2
    
    # COGS za period
    total_cogs = self.db.query(
        func.sum(Sale.ukupnoCOGS)
    ).filter(
        Sale.datumVrijeme >= start_date,
        Sale.datumVrijeme <= end_date
    ).scalar() or 0
    
    total_cogs = float(total_cogs)
    
    if total_cogs == 0:
        return None
    
    days_in_period = (end_date - start_date).days
    daily_cogs = total_cogs / days_in_period if days_in_period > 0 else 0
    
    if daily_cogs == 0:
        return None
    
    dpo = avg_payables / daily_cogs
    
    return round(dpo, 2)

def calculate_ccc(
    self,
    company_id: str,
    station_id: str,
    start_date: datetime,
    end_date: datetime
) -> Optional[Dict]:
    """
    CCC - Ciklus Konverzije Gotovine (Cash Conversion Cycle)
    Formula: DIO + DSO - DPO
    """
    
    dio = self.calculate_dio(station_id, start_date, end_date)
    dso = self.calculate_dso(company_id, start_date, end_date)
    dpo = self.calculate_dpo(company_id, start_date, end_date)
    
    if dio is None or dso is None or dpo is None:
        return None
    
    ccc = dio + dso - dpo
    
    return {
        'ccc': round(ccc, 2),
        'dio': dio,
        'dso': dso,
        'dpo': dpo,
        'components': {
            'dio_description': 'Dani vezanih zaliha',
            'dso_description': 'Dani naplate potraživanja',
            'dpo_description': 'Dani odgode plaćanja'
        }
    }
```

**Dodaj API endpoints u `/python-analytics/app/api/kpi.py`:**
```python
@router.get("/dso/{company_id}")
async def get_dso(
    company_id: str,
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """DSO - Dani Naplate Potraživanja"""
    
    if not end_date:
        end_date = datetime.now()
    else:
        end_date = datetime.fromisoformat(end_date)
    
    if not start_date:
        start_date = end_date - timedelta(days=365)
    else:
        start_date = datetime.fromisoformat(start_date)
    
    kpi_service = KPIService(db)
    dso = kpi_service.calculate_dso(company_id, start_date, end_date)
    
    if dso is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za kalkulaciju DSO"
        )
    
    return {
        "company_id": company_id,
        "kpi_name": "DSO - Dani Naplate Potraživanja",
        "kpi_name_en": "Days Sales Outstanding",
        "value": dso,
        "unit": "dana",
        "period": {
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat()
        },
        "interpretation": {
            "description": "Prosječan broj dana potrebnih za naplatu potraživanja",
            "lower_is_better": True,
            "benchmark": {
                "excellent": "< 30 dana",
                "good": "30-45 dana",
                "average": "45-60 dana",
                "poor": "> 60 dana"
            }
        }
    }

@router.get("/dpo/{company_id}")
async def get_dpo(
    company_id: str,
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """DPO - Dani Odgode Plaćanja Obaveza"""
    
    if not end_date:
        end_date = datetime.now()
    else:
        end_date = datetime.fromisoformat(end_date)
    
    if not start_date:
        start_date = end_date - timedelta(days=365)
    else:
        start_date = datetime.fromisoformat(start_date)
    
    kpi_service = KPIService(db)
    dpo = kpi_service.calculate_dpo(company_id, start_date, end_date)
    
    if dpo is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za kalkulaciju DPO"
        )
    
    return {
        "company_id": company_id,
        "kpi_name": "DPO - Dani Odgode Plaćanja Obaveza",
        "kpi_name_en": "Days Payables Outstanding",
        "value": dpo,
        "unit": "dana",
        "period": {
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat()
        },
        "interpretation": {
            "description": "Prosječan broj dana prije plaćanja obaveza dobavljačima",
            "higher_is_better": True,
            "benchmark": {
                "excellent": "> 60 dana",
                "good": "45-60 dana",
                "average": "30-45 dana",
                "poor": "< 30 dana"
            }
        }
    }

@router.get("/ccc/{company_id}/{station_id}")
async def get_ccc(
    company_id: str,
    station_id: str,
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """CCC - Ciklus Konverzije Gotovine"""
    
    if not end_date:
        end_date = datetime.now()
    else:
        end_date = datetime.fromisoformat(end_date)
    
    if not start_date:
        start_date = end_date - timedelta(days=365)
    else:
        start_date = datetime.fromisoformat(start_date)
    
    kpi_service = KPIService(db)
    ccc_data = kpi_service.calculate_ccc(company_id, station_id, start_date, end_date)
    
    if ccc_data is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za kalkulaciju CCC"
        )
    
    return {
        "company_id": company_id,
        "station_id": station_id,
        "kpi_name": "CCC - Ciklus Konverzije Gotovine",
        "kpi_name_en": "Cash Conversion Cycle",
        "value": ccc_data['ccc'],
        "unit": "dana",
        "period": {
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat()
        },
        "breakdown": {
            "dio": ccc_data['dio'],
            "dso": ccc_data['dso'],
            "dpo": ccc_data['dpo']
        },
        "formula": "CCC = DIO + DSO - DPO",
        "interpretation": {
            "description": "Vrijeme potrebno da se novac uložen u zalihe vrati kao gotovina",
            "lower_is_better": True,
            "benchmark": {
                "excellent": "< 30 dana",
                "good": "30-50 dana",
                "average": "50-70 dana",
                "poor": "> 70 dana"
            }
        }
    }
```

**Acceptance Criteria:**
- ✅ DSO kalkulacija
- ✅ DPO kalkulacija
- ✅ CCC kalkulacija
- ✅ API endpoints
- ✅ Interpretacija rezultata

---

### Task 6.2: Cover Days & Slow-Moving Stock (3h)
**Opis:** Implementirati Cover Days i detekciju sporih zaliha

**Dodaj u KPI Service:**
```python
def calculate_cover_days(
    self,
    station_id: str,
    product_id: Optional[str] = None
) -> Dict:
    """
    Dani Pokrića (Cover Days / Days of Supply)
    Formula: Trenutne zalihe / Prosječna dnevna prodaja
    """
    
    # Najnoviji snapshot
    latest_snapshot = self.db.query(InventorySnapshot).filter(
        InventorySnapshot.stationId == station_id
    ).order_by(
        InventorySnapshot.datum.desc()
    ).first()
    
    if not latest_snapshot:
        return {"error": "Nema podataka o zalihama"}
    
    # Prosječna dnevna prodaja za zadnjih 30 dana
    thirty_days_ago = datetime.now() - timedelta(days=30)
    
    if product_id:
        # Za pojedinačni proizvod
        inventory_item = self.db.query(InventoryItem).filter(
            InventoryItem.snapshotId == latest_snapshot.id,
            InventoryItem.productId == product_id
        ).first()
        
        if not inventory_item:
            return {"error": "Proizvod nije pronađen u zalihama"}
        
        current_quantity = float(inventory_item.kolicina)
        
        # Prosječna dnevna prodaja
        avg_daily_sales = self.db.query(
            func.avg(func.sum(SaleItem.kolicina))
        ).join(
            Sale
        ).filter(
            Sale.stationId == station_id,
            Sale.datumVrijeme >= thirty_days_ago,
            SaleItem.productId == product_id
        ).group_by(
            func.date(Sale.datumVrijeme)
        ).scalar() or 0
        
        avg_daily_sales = float(avg_daily_sales)
        
        if avg_daily_sales == 0:
            cover_days = 999  # Nema prodaje
        else:
            cover_days = current_quantity / avg_daily_sales
        
        return {
            "product_id": product_id,
            "current_quantity": current_quantity,
            "avg_daily_sales": round(avg_daily_sales, 2),
            "cover_days": round(cover_days, 2)
        }
    else:
        # Za sve proizvode
        inventory_items = self.db.query(InventoryItem).filter(
            InventoryItem.snapshotId == latest_snapshot.id
        ).all()
        
        results = []
        
        for item in inventory_items:
            avg_daily_sales = self.db.query(
                func.avg(func.sum(SaleItem.kolicina))
            ).join(
                Sale
            ).filter(
                Sale.stationId == station_id,
                Sale.datumVrijeme >= thirty_days_ago,
                SaleItem.productId == item.productId
            ).group_by(
                func.date(Sale.datumVrijeme)
            ).scalar() or 0
            
            avg_daily_sales = float(avg_daily_sales)
            current_quantity = float(item.kolicina)
            
            if avg_daily_sales == 0:
                cover_days = 999
            else:
                cover_days = current_quantity / avg_daily_sales
            
            results.append({
                "product_id": item.productId,
                "current_quantity": current_quantity,
                "avg_daily_sales": round(avg_daily_sales, 2),
                "cover_days": round(cover_days, 2)
            })
        
        return {
            "station_id": station_id,
            "snapshot_date": latest_snapshot.datum.isoformat(),
            "products": results
        }

def identify_slow_moving_stock(
    self,
    station_id: str,
    cover_days_threshold: int = 60
) -> list:
    """
    Spore Zalihe (Slow-moving Stock)
    Proizvodi sa cover days > threshold
    """
    
    cover_data = self.calculate_cover_days(station_id)
    
    if "error" in cover_data:
        return []
    
    slow_moving = [
        product for product in cover_data.get("products", [])
        if product["cover_days"] > cover_days_threshold and product["cover_days"] < 900
    ]
    
    # Sortiraj po cover days (najsporiji prvi)
    slow_moving.sort(key=lambda x: x["cover_days"], reverse=True)
    
    return slow_moving
```

**API endpoints:**
```python
@router.get("/cover-days/{station_id}")
async def get_cover_days(
    station_id: str,
    product_id: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Dani Pokrića (Cover Days)"""
    
    kpi_service = KPIService(db)
    result = kpi_service.calculate_cover_days(station_id, product_id)
    
    return {
        "kpi_name": "Dani Pokrića",
        "kpi_name_en": "Cover Days / Days of Supply",
        "data": result,
        "interpretation": {
            "description": "Broj dana koliko trenutne zalihe mogu pokriti prodaju",
            "optimal_range": "30-45 dana",
            "too_high": "> 60 dana (previsoke zalihe)",
            "too_low": "< 15 dana (rizik stockout-a)"
        }
    }

@router.get("/slow-moving/{station_id}")
async def get_slow_moving_stock(
    station_id: str,
    threshold: int = Query(60, ge=30, le=180),
    db: Session = Depends(get_db)
):
    """Spore Zalihe (Slow-moving Stock)"""
    
    kpi_service = KPIService(db)
    slow_moving = kpi_service.identify_slow_moving_stock(station_id, threshold)
    
    total_items = len(slow_moving)
    
    return {
        "station_id": station_id,
        "kpi_name": "Spore Zalihe",
        "kpi_name_en": "Slow-moving Stock",
        "threshold_days": threshold,
        "total_items": total_items,
        "items": slow_moving,
        "recommendation": "Razmotrite redistribuciju ili promotivne akcije za ove proizvode"
    }
```

**Acceptance Criteria:**
- ✅ Cover Days kalkulacija
- ✅ Slow-moving stock identifikacija
- ✅ API endpoints
- ✅ Per-product i aggregate analiza

---

**NASTAVAK U SLEDEĆEM DIJELU...**

---

# 📌 Napomene za DIO 2

## Completed Sprints: 4-6 (Partially)
- ✅ Sprint 4: Station Profiles & CRUD
- ✅ Sprint 5: Python Analytics Service - Basic Setup
- ⏳ Sprint 6: Advanced KPI Calculations (u toku)

## Remaining in DIO 2:
- Sprint 6: Completion (EOQ, Safety Stock, ROP)
- Sprint 7-8: Dashboards & Visualizations
- Sprint 9-10: Forecasting & Predictions
- Sprint 11: What-If Simulator

## Estimated Time: DIO 2
- **Total:** 10-14 sedmica (solo rad)
- **Sprint 4:** 7-10 dana
- **Sprint 5:** 7-10 dana
- **Sprint 6:** 10-14 dana (advanced KPIs)
- **Sprint 7-11:** Dashboards, forecasting, simulator

---

**📁 Fajl:** `sprint_plan_dio_2.md`  
**Status:** Nastavak slijedi u DIO 3  
**Verzija:** 1.0
