import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const stationUpdateSchema = z.object({
  sifra: z.string().min(1).optional(),
  naziv: z.string().min(1).optional(),
  adresa: z.string().optional(),
  grad: z.string().optional(),
  region: z.string().optional(),
  aktivna: z.boolean().optional(),
})

// GET - Pojedinačna pumpa
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const station = await prisma.station.findFirst({
      where: {
        id,
        companyId: session.user.companyId,
      },
      include: {
        products: {
          include: {
            product: true,
          },
          where: {
            aktivanNaPumpi: true,
          },
        },
        _count: {
          select: {
            sales: true,
            inventorySnapshots: true,
          },
        },
      },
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
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only admin and manager can update stations
    if (!['admin', 'manager'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Forbidden: Nemate dozvolu za ažuriranje pumpi' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validatedData = stationUpdateSchema.parse(body)

    // Check if station exists and belongs to company
    const existing = await prisma.station.findFirst({
      where: {
        id,
        companyId: session.user.companyId,
      },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Pumpa nije pronađena' },
        { status: 404 }
      )
    }

    // Check for duplicate sifra if updating
    if (validatedData.sifra && validatedData.sifra !== existing.sifra) {
      const duplicate = await prisma.station.findUnique({
        where: { sifra: validatedData.sifra },
      })
      if (duplicate) {
        return NextResponse.json(
          { error: 'Pumpa sa ovom šifrom već postoji' },
          { status: 400 }
        )
      }
    }

    const station = await prisma.station.update({
      where: { id },
      data: validatedData,
    })

    return NextResponse.json({ station })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validacijska greška', details: error.issues },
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

// DELETE - Brisanje pumpe (soft delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only admin can delete stations
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Samo admin može brisati pumpe' },
        { status: 403 }
      )
    }

    // Check if station exists and belongs to company
    const existing = await prisma.station.findFirst({
      where: {
        id,
        companyId: session.user.companyId,
      },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Pumpa nije pronađena' },
        { status: 404 }
      )
    }

    // Soft delete - just deactivate
    await prisma.station.update({
      where: { id },
      data: { aktivna: false },
    })

    return NextResponse.json({ success: true, message: 'Pumpa deaktivirana' })
  } catch (error) {
    console.error('Error deleting station:', error)
    return NextResponse.json(
      { error: 'Greška prilikom brisanja pumpe' },
      { status: 500 }
    )
  }
}
