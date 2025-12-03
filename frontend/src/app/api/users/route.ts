import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import bcrypt from 'bcryptjs'

const userSchema = z.object({
  email: z.string().email('Email nije validan'),
  ime: z.string().min(1, 'Ime je obavezno'),
  prezime: z.string().min(1, 'Prezime je obavezno'),
  password: z.string().min(6, 'Lozinka mora imati najmanje 6 karaktera').optional(),
  role: z.enum(['admin', 'manager', 'analyst']).default('analyst'),
  aktivanKorisnik: z.boolean().default(true),
})

// GET - Lista svih korisnika
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only admin can view users
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Samo admin može pregledati korisnike' },
        { status: 403 }
      )
    }

    const users = await prisma.user.findMany({
      where: {
        companyId: session.user.companyId,
      },
      select: {
        id: true,
        email: true,
        ime: true,
        prezime: true,
        role: true,
        aktivanKorisnik: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json(
      { error: 'Greška prilikom učitavanja korisnika' },
      { status: 500 }
    )
  }
}

// POST - Kreiranje novog korisnika
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only admin can create users
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Samo admin može kreirati korisnike' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validatedData = userSchema.parse(body)

    // Check for duplicate email
    const existing = await prisma.user.findUnique({
      where: { email: validatedData.email },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Korisnik sa ovim emailom već postoji' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      validatedData.password || 'password123',
      12
    )

    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        ime: validatedData.ime,
        prezime: validatedData.prezime,
        password: hashedPassword,
        role: validatedData.role,
        aktivanKorisnik: validatedData.aktivanKorisnik,
        companyId: session.user.companyId,
      },
      select: {
        id: true,
        email: true,
        ime: true,
        prezime: true,
        role: true,
        aktivanKorisnik: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ user }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validacijska greška', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error creating user:', error)
    return NextResponse.json(
      { error: 'Greška prilikom kreiranja korisnika' },
      { status: 500 }
    )
  }
}
