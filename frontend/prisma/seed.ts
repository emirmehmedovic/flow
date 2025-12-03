import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // ===========================
  // 1. COMPANY
  // ===========================
  const company = await prisma.company.upsert({
    where: { pib: '4200000000000' },
    update: {},
    create: {
      naziv: 'Flow Petrol d.o.o.',
      pib: '4200000000000',
      adresa: 'Maršala Tita 1, 71000 Sarajevo',
      telefon: '+387 33 123 456',
      email: 'info@flowpetrol.ba',
      aktivna: true,
    },
  })
  console.log('✅ Company created:', company.naziv)

  // ===========================
  // 2. USERS
  // ===========================
  const hashedPassword = await bcrypt.hash('password123', 12)

  const users = [
    {
      email: 'admin@flowpetrol.ba',
      password: hashedPassword,
      ime: 'Admin',
      prezime: 'Korisnik',
      role: 'admin',
      companyId: company.id,
    },
    {
      email: 'manager@flowpetrol.ba',
      password: hashedPassword,
      ime: 'Menadžer',
      prezime: 'Pumpe',
      role: 'manager',
      companyId: company.id,
    },
    {
      email: 'analyst@flowpetrol.ba',
      password: hashedPassword,
      ime: 'Analitičar',
      prezime: 'Podataka',
      role: 'analyst',
      companyId: company.id,
    },
  ]

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    })
  }
  console.log('✅ Users created:', users.length)

  // ===========================
  // 3. STATIONS (10 pumpi)
  // ===========================
  const stations = [
    { sifra: 'PS-001', naziv: 'Pumpa Sarajevo Centar', adresa: 'Zmaja od Bosne 10', grad: 'Sarajevo', region: 'Sarajevo' },
    { sifra: 'PS-002', naziv: 'Pumpa Ilidža', adresa: 'Butmirska cesta 5', grad: 'Ilidža', region: 'Sarajevo' },
    { sifra: 'PS-003', naziv: 'Pumpa Vogošća', adresa: 'Jošanička 12', grad: 'Vogošća', region: 'Sarajevo' },
    { sifra: 'PS-004', naziv: 'Pumpa Zenica', adresa: 'Londža bb', grad: 'Zenica', region: 'Zeničko-dobojski' },
    { sifra: 'PS-005', naziv: 'Pumpa Tuzla', adresa: 'Turalibegova 50', grad: 'Tuzla', region: 'Tuzlanski' },
    { sifra: 'PS-006', naziv: 'Pumpa Mostar', adresa: 'Bulevar 15', grad: 'Mostar', region: 'Hercegovačko-neretvanski' },
    { sifra: 'PS-007', naziv: 'Pumpa Bihać', adresa: 'Bosanska 22', grad: 'Bihać', region: 'Unsko-sanski' },
    { sifra: 'PS-008', naziv: 'Pumpa Travnik', adresa: 'Bosanska 8', grad: 'Travnik', region: 'Srednjobosanski' },
    { sifra: 'PS-009', naziv: 'Pumpa Brčko', adresa: 'Bulevar mira 30', grad: 'Brčko', region: 'Brčko distrikt' },
    { sifra: 'PS-010', naziv: 'Pumpa Banja Luka', adresa: 'Kralja Petra I 100', grad: 'Banja Luka', region: 'Republika Srpska' },
  ]

  for (const station of stations) {
    await prisma.station.upsert({
      where: { sifra: station.sifra },
      update: {},
      create: {
        ...station,
        companyId: company.id,
        aktivna: true,
      },
    })
  }
  console.log('✅ Stations created:', stations.length)

  // ===========================
  // 4. PRODUCTS
  // ===========================
  const products = [
    // Gorivo
    { sifra: 'BMB-95', naziv: 'Benzin BMB 95', kategorija: 'fuel', jedinicaMjere: 'litar', pdvStopa: 17.0 },
    { sifra: 'BMB-98', naziv: 'Benzin BMB 98 Premium', kategorija: 'fuel', jedinicaMjere: 'litar', pdvStopa: 17.0 },
    { sifra: 'DIZEL', naziv: 'Euro Dizel', kategorija: 'fuel', jedinicaMjere: 'litar', pdvStopa: 17.0 },
    { sifra: 'DIZEL-P', naziv: 'Euro Dizel Premium', kategorija: 'fuel', jedinicaMjere: 'litar', pdvStopa: 17.0 },
    { sifra: 'LPG', naziv: 'Auto Plin (LPG)', kategorija: 'fuel', jedinicaMjere: 'litar', pdvStopa: 17.0 },
    { sifra: 'ADBLUE', naziv: 'AdBlue', kategorija: 'fuel', jedinicaMjere: 'litar', pdvStopa: 17.0 },
    
    // Shop - Pića
    { sifra: 'COCA-05', naziv: 'Coca-Cola 0.5L', kategorija: 'shop', jedinicaMjere: 'komad', pdvStopa: 17.0 },
    { sifra: 'FANTA-05', naziv: 'Fanta 0.5L', kategorija: 'shop', jedinicaMjere: 'komad', pdvStopa: 17.0 },
    { sifra: 'VODA-05', naziv: 'Voda 0.5L', kategorija: 'shop', jedinicaMjere: 'komad', pdvStopa: 17.0 },
    { sifra: 'KAFA-ESP', naziv: 'Espresso Kafa', kategorija: 'shop', jedinicaMjere: 'komad', pdvStopa: 17.0 },
    { sifra: 'REDBULL', naziv: 'Red Bull 0.25L', kategorija: 'shop', jedinicaMjere: 'komad', pdvStopa: 17.0 },
    
    // Shop - Hrana
    { sifra: 'SENDVIC', naziv: 'Sendvič', kategorija: 'shop', jedinicaMjere: 'komad', pdvStopa: 17.0 },
    { sifra: 'BUREK', naziv: 'Burek', kategorija: 'shop', jedinicaMjere: 'komad', pdvStopa: 17.0 },
    { sifra: 'CIPS-L', naziv: 'Čips Lays', kategorija: 'shop', jedinicaMjere: 'komad', pdvStopa: 17.0 },
    { sifra: 'COKOLADA', naziv: 'Čokolada Milka', kategorija: 'shop', jedinicaMjere: 'komad', pdvStopa: 17.0 },
    
    // Shop - Cigarete
    { sifra: 'MARLBORO', naziv: 'Marlboro Red', kategorija: 'shop', jedinicaMjere: 'kutija', pdvStopa: 17.0 },
    { sifra: 'LUCKY', naziv: 'Lucky Strike', kategorija: 'shop', jedinicaMjere: 'kutija', pdvStopa: 17.0 },
    { sifra: 'DRINA', naziv: 'Drina', kategorija: 'shop', jedinicaMjere: 'kutija', pdvStopa: 17.0 },
    
    // Services
    { sifra: 'PRANJE-A', naziv: 'Pranje Automobila', kategorija: 'service', jedinicaMjere: 'usluga', pdvStopa: 17.0 },
    { sifra: 'USISAVANJE', naziv: 'Usisavanje', kategorija: 'service', jedinicaMjere: 'usluga', pdvStopa: 17.0 },
  ]

  for (const product of products) {
    await prisma.product.upsert({
      where: { sifra: product.sifra },
      update: {},
      create: {
        ...product,
        aktivanProizvod: true,
      },
    })
  }
  console.log('✅ Products created:', products.length)

  // ===========================
  // 5. STATION PRODUCTS (cijene po pumpama)
  // ===========================
  const allStations = await prisma.station.findMany()
  const allProducts = await prisma.product.findMany()

  const fuelPrices: Record<string, { nabavna: number; prodajna: number }> = {
    'BMB-95': { nabavna: 2.10, prodajna: 2.49 },
    'BMB-98': { nabavna: 2.25, prodajna: 2.69 },
    'DIZEL': { nabavna: 2.05, prodajna: 2.39 },
    'DIZEL-P': { nabavna: 2.15, prodajna: 2.55 },
    'LPG': { nabavna: 0.95, prodajna: 1.29 },
    'ADBLUE': { nabavna: 0.80, prodajna: 1.50 },
  }

  const shopPrices: Record<string, { nabavna: number; prodajna: number }> = {
    'COCA-05': { nabavna: 1.20, prodajna: 2.50 },
    'FANTA-05': { nabavna: 1.20, prodajna: 2.50 },
    'VODA-05': { nabavna: 0.30, prodajna: 1.00 },
    'KAFA-ESP': { nabavna: 0.50, prodajna: 2.00 },
    'REDBULL': { nabavna: 2.50, prodajna: 4.50 },
    'SENDVIC': { nabavna: 2.00, prodajna: 4.50 },
    'BUREK': { nabavna: 1.50, prodajna: 3.50 },
    'CIPS-L': { nabavna: 1.00, prodajna: 2.50 },
    'COKOLADA': { nabavna: 1.50, prodajna: 3.00 },
    'MARLBORO': { nabavna: 5.50, prodajna: 7.00 },
    'LUCKY': { nabavna: 5.00, prodajna: 6.50 },
    'DRINA': { nabavna: 3.50, prodajna: 4.50 },
    'PRANJE-A': { nabavna: 3.00, prodajna: 10.00 },
    'USISAVANJE': { nabavna: 0.50, prodajna: 2.00 },
  }

  let stationProductCount = 0
  for (const station of allStations) {
    for (const product of allProducts) {
      const prices = fuelPrices[product.sifra] || shopPrices[product.sifra]
      if (prices) {
        await prisma.stationProduct.upsert({
          where: {
            stationId_productId: {
              stationId: station.id,
              productId: product.id,
            },
          },
          update: {},
          create: {
            stationId: station.id,
            productId: product.id,
            nabavnaCijena: prices.nabavna,
            prodajnaCijena: prices.prodajna,
            minimalneZalihe: product.kategorija === 'fuel' ? 1000 : 10,
            maksimalneZalihe: product.kategorija === 'fuel' ? 50000 : 100,
            aktivanNaPumpi: true,
          },
        })
        stationProductCount++
      }
    }
  }
  console.log('✅ Station Products created:', stationProductCount)

  // ===========================
  // 6. SUPPLIERS
  // ===========================
  const suppliers = [
    { naziv: 'INA d.d.', pib: '4200000000001', adresa: 'Zagreb, Hrvatska', telefon: '+385 1 234 5678', email: 'nabava@ina.hr' },
    { naziv: 'Nestro Petrol', pib: '4200000000002', adresa: 'Banja Luka, BiH', telefon: '+387 51 123 456', email: 'prodaja@nestro.ba' },
    { naziv: 'Coca-Cola HBC', pib: '4200000000003', adresa: 'Sarajevo, BiH', telefon: '+387 33 789 012', email: 'orders@cchbc.ba' },
    { naziv: 'Tobacco d.o.o.', pib: '4200000000004', adresa: 'Mostar, BiH', telefon: '+387 36 456 789', email: 'prodaja@tobacco.ba' },
  ]

  for (const supplier of suppliers) {
    await prisma.supplier.upsert({
      where: { id: supplier.pib }, // Using pib as unique identifier workaround
      update: {},
      create: {
        ...supplier,
        companyId: company.id,
        aktivanDobavljac: true,
      },
    })
  }
  console.log('✅ Suppliers created:', suppliers.length)

  // ===========================
  // 7. CUSTOMERS
  // ===========================
  const customers = [
    { naziv: 'Taxi Sarajevo d.o.o.', pib: '4200000000010', adresa: 'Sarajevo', telefon: '+387 33 111 222', email: 'taxi@sarajevo.ba' },
    { naziv: 'Transport Zenica', pib: '4200000000011', adresa: 'Zenica', telefon: '+387 32 333 444', email: 'info@transportze.ba' },
    { naziv: 'Gradski Prevoz Tuzla', pib: '4200000000012', adresa: 'Tuzla', telefon: '+387 35 555 666', email: 'nabava@gptuzla.ba' },
  ]

  for (const customer of customers) {
    await prisma.customer.upsert({
      where: { id: customer.pib },
      update: {},
      create: {
        ...customer,
        companyId: company.id,
        aktivanKupac: true,
      },
    })
  }
  console.log('✅ Customers created:', customers.length)

  console.log('')
  console.log('🎉 Database seed completed successfully!')
  console.log('')
  console.log('📝 Test Credentials:')
  console.log('   Email: admin@flowpetrol.ba')
  console.log('   Password: password123')
  console.log('')
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
