import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Validation schema
const productSchema = z.object({
  sifra: z.string().min(1, 'Šifra je obavezna'),
  naziv: z.string().min(1, 'Naziv je obavezan'),
  kategorija: z.enum(['fuel', 'shop', 'service']),
  jedinicaMjere: z.string().min(1, 'Jedinica mjere je obavezna'),
  pdvStopa: z.number().min(0).max(100).default(17.0),
  aktivanProizvod: z.boolean().default(true),
})

// GET - Lista svih proizvoda
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const kategorija = searchParams.get('kategorija')
    const aktivan = searchParams.get('aktivan')

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { naziv: { contains: search, mode: 'insensitive' } },
        { sifra: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (kategorija) {
      where.kategorija = kategorija
    }

    if (aktivan !== null && aktivan !== undefined) {
      where.aktivanProizvod = aktivan === 'true'
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        _count: {
          select: {
            stationProducts: true,
          },
        },
      },
      orderBy: [{ kategorija: 'asc' }, { naziv: 'asc' }],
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
    const session = await getServerSession(authOptions)

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only admin and manager can create products
    if (!['admin', 'manager'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Forbidden: Nemate dozvolu za kreiranje proizvoda' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validatedData = productSchema.parse(body)

    // Check for duplicate sifra
    const existing = await prisma.product.findUnique({
      where: { sifra: validatedData.sifra },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Proizvod sa ovom šifrom već postoji' },
        { status: 400 }
      )
    }

    const product = await prisma.product.create({
      data: validatedData,
    })

    return NextResponse.json({ product }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validacijska greška', details: error.issues },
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
