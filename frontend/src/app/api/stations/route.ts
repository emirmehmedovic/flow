import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Validation schema
const stationSchema = z.object({
  sifra: z.string().min(1, 'Šifra je obavezna'),
  naziv: z.string().min(1, 'Naziv je obavezan'),
  adresa: z.string().optional(),
  grad: z.string().optional(),
  region: z.string().optional(),
  aktivna: z.boolean().default(true),
})

// GET - Lista svih pumpi
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const aktivna = searchParams.get('aktivna')

    const where: Record<string, unknown> = {
      companyId: session.user.companyId,
    }

    if (search) {
      where.OR = [
        { naziv: { contains: search, mode: 'insensitive' } },
        { sifra: { contains: search, mode: 'insensitive' } },
        { grad: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (aktivna !== null && aktivna !== undefined) {
      where.aktivna = aktivna === 'true'
    }

    const stations = await prisma.station.findMany({
      where,
      include: {
        _count: {
          select: {
            products: true,
            sales: true,
          },
        },
      },
      orderBy: { naziv: 'asc' },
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

    // Only admin and manager can create stations
    if (!['admin', 'manager'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Forbidden: Nemate dozvolu za kreiranje pumpi' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validatedData = stationSchema.parse(body)

    // Check for duplicate sifra
    const existing = await prisma.station.findUnique({
      where: { sifra: validatedData.sifra },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Pumpa sa ovom šifrom već postoji' },
        { status: 400 }
      )
    }

    const station = await prisma.station.create({
      data: {
        ...validatedData,
        companyId: session.user.companyId,
      },
    })

    return NextResponse.json({ station }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validacijska greška', details: error.issues },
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
