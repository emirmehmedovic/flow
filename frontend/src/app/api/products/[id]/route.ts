import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const productUpdateSchema = z.object({
  sifra: z.string().min(1).optional(),
  naziv: z.string().min(1).optional(),
  kategorija: z.enum(['fuel', 'shop', 'service']).optional(),
  jedinicaMjere: z.string().min(1).optional(),
  pdvStopa: z.number().min(0).max(100).optional(),
  aktivanProizvod: z.boolean().optional(),
})

// GET - Pojedinačni proizvod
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

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        stationProducts: {
          include: {
            station: {
              select: {
                id: true,
                naziv: true,
                sifra: true,
                grad: true,
              },
            },
          },
          where: {
            station: {
              companyId: session.user.companyId,
            },
          },
        },
        _count: {
          select: {
            saleItems: true,
          },
        },
      },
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
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only admin and manager can update products
    if (!['admin', 'manager'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Forbidden: Nemate dozvolu za ažuriranje proizvoda' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validatedData = productUpdateSchema.parse(body)

    // Check if product exists
    const existing = await prisma.product.findUnique({
      where: { id },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Proizvod nije pronađen' },
        { status: 404 }
      )
    }

    // Check for duplicate sifra if updating
    if (validatedData.sifra && validatedData.sifra !== existing.sifra) {
      const duplicate = await prisma.product.findUnique({
        where: { sifra: validatedData.sifra },
      })
      if (duplicate) {
        return NextResponse.json(
          { error: 'Proizvod sa ovom šifrom već postoji' },
          { status: 400 }
        )
      }
    }

    const product = await prisma.product.update({
      where: { id },
      data: validatedData,
    })

    return NextResponse.json({ product })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validacijska greška', details: error.issues },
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

// DELETE - Brisanje proizvoda (soft delete)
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

    // Only admin can delete products
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Samo admin može brisati proizvode' },
        { status: 403 }
      )
    }

    // Check if product exists
    const existing = await prisma.product.findUnique({
      where: { id },
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Proizvod nije pronađen' },
        { status: 404 }
      )
    }

    // Soft delete - just deactivate
    await prisma.product.update({
      where: { id },
      data: { aktivanProizvod: false },
    })

    return NextResponse.json({ success: true, message: 'Proizvod deaktiviran' })
  } catch (error) {
    console.error('Error deleting product:', error)
    return NextResponse.json(
      { error: 'Greška prilikom brisanja proizvoda' },
      { status: 500 }
    )
  }
}
