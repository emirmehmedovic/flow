import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

// Types
interface StationData {
  sifra: string
  naziv: string
  grad: string
  productsCount: number
  salesCount: number
}

interface ProductData {
  sifra: string
  naziv: string
  kategorija: string
  jedinicaMjere: string
  pdvStopa: number
}

interface SalesData {
  datum: string
  pumpa: string
  ukupno: number
  cogs: number
  marza: number
  transakcije: number
}

interface KPIData {
  dio: number
  dso: number
  dpo: number
  ccc: number
  obrtZaliha: number
  brutoMarza: number
}

// PDF Generator
export class PDFReportGenerator {
  private doc: jsPDF

  constructor() {
    this.doc = new jsPDF()
  }

  private addHeader(title: string, subtitle?: string) {
    // Logo placeholder
    this.doc.setFillColor(59, 130, 246) // Blue
    this.doc.rect(14, 10, 40, 12, 'F')
    this.doc.setTextColor(255, 255, 255)
    this.doc.setFontSize(14)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('FLOW', 20, 18)

    // Title
    this.doc.setTextColor(15, 23, 42) // Slate-900
    this.doc.setFontSize(20)
    this.doc.text(title, 14, 35)

    if (subtitle) {
      this.doc.setFontSize(11)
      this.doc.setTextColor(100, 116, 139) // Slate-500
      this.doc.text(subtitle, 14, 42)
    }

    // Date
    this.doc.setFontSize(10)
    this.doc.text(`Generirano: ${new Date().toLocaleString('bs-BA')}`, 14, 50)

    return 55 // Return Y position after header
  }

  private addFooter(pageNumber: number) {
    const pageHeight = this.doc.internal.pageSize.height
    this.doc.setFontSize(8)
    this.doc.setTextColor(100, 116, 139)
    this.doc.text(
      `Flow Analytics | Stranica ${pageNumber}`,
      14,
      pageHeight - 10
    )
    this.doc.text(
      `© ${new Date().getFullYear()} Flow Petrol d.o.o.`,
      this.doc.internal.pageSize.width - 60,
      pageHeight - 10
    )
  }

  generateDailySalesReport(
    date: string,
    salesData: SalesData[],
    totals: { sales: number; cogs: number; margin: number; transactions: number }
  ): Blob {
    let y = this.addHeader('Dnevni Izvještaj Prodaje', `Datum: ${date}`)

    // Summary cards
    this.doc.setFillColor(248, 250, 252) // Slate-50
    this.doc.roundedRect(14, y, 85, 25, 3, 3, 'F')
    this.doc.roundedRect(105, y, 85, 25, 3, 3, 'F')

    this.doc.setFontSize(10)
    this.doc.setTextColor(100, 116, 139)
    this.doc.text('Ukupna Prodaja', 18, y + 8)
    this.doc.text('Bruto Marža', 109, y + 8)

    this.doc.setFontSize(16)
    this.doc.setTextColor(15, 23, 42)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text(`${(totals.sales / 1000).toFixed(1)}K KM`, 18, y + 18)
    this.doc.text(`${totals.margin.toFixed(1)}%`, 109, y + 18)

    y += 35

    // Table
    autoTable(this.doc, {
      startY: y,
      head: [['Pumpa', 'Prodaja', 'COGS', 'Marža %', 'Trans.']],
      body: salesData.map((row) => [
        row.pumpa,
        `${(row.ukupno / 1000).toFixed(1)}K`,
        `${(row.cogs / 1000).toFixed(1)}K`,
        `${row.marza.toFixed(1)}%`,
        row.transakcije.toString(),
      ]),
      theme: 'striped',
      headStyles: {
        fillColor: [59, 130, 246],
        textColor: 255,
        fontStyle: 'bold',
      },
      styles: {
        fontSize: 9,
        cellPadding: 4,
      },
      columnStyles: {
        0: { cellWidth: 60 },
        1: { halign: 'right' },
        2: { halign: 'right' },
        3: { halign: 'right' },
        4: { halign: 'right' },
      },
    })

    this.addFooter(1)
    return this.doc.output('blob')
  }

  generateKPIReport(kpiData: KPIData, companyName: string): Blob {
    let y = this.addHeader('Izvještaj Likvidnosti', companyName)

    // CCC Hero
    this.doc.setFillColor(59, 130, 246)
    this.doc.roundedRect(14, y, 180, 35, 3, 3, 'F')

    this.doc.setTextColor(255, 255, 255)
    this.doc.setFontSize(12)
    this.doc.text('Ciklus Konverzije Gotovine (CCC)', 20, y + 12)

    this.doc.setFontSize(28)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text(`${kpiData.ccc} dana`, 20, y + 28)

    this.doc.setFontSize(10)
    this.doc.setFont('helvetica', 'normal')
    this.doc.text(`Formula: DIO + DSO - DPO = ${kpiData.dio} + ${kpiData.dso} - ${kpiData.dpo}`, 100, y + 28)

    y += 45

    // KPI Cards
    const kpis = [
      { name: 'DIO', value: kpiData.dio, unit: 'dana', desc: 'Dani Vezanih Zaliha' },
      { name: 'DSO', value: kpiData.dso, unit: 'dana', desc: 'Dani Naplate' },
      { name: 'DPO', value: kpiData.dpo, unit: 'dana', desc: 'Dani Odgode Plaćanja' },
      { name: 'Obrt', value: kpiData.obrtZaliha, unit: 'x', desc: 'Obrt Zaliha Godišnje' },
    ]

    let x = 14
    kpis.forEach((kpi) => {
      this.doc.setFillColor(248, 250, 252)
      this.doc.roundedRect(x, y, 42, 30, 3, 3, 'F')

      this.doc.setFontSize(8)
      this.doc.setTextColor(100, 116, 139)
      this.doc.text(kpi.name, x + 4, y + 8)

      this.doc.setFontSize(16)
      this.doc.setTextColor(15, 23, 42)
      this.doc.setFont('helvetica', 'bold')
      this.doc.text(`${kpi.value}${kpi.unit}`, x + 4, y + 20)

      this.doc.setFontSize(7)
      this.doc.setFont('helvetica', 'normal')
      this.doc.setTextColor(100, 116, 139)
      this.doc.text(kpi.desc, x + 4, y + 26)

      x += 46
    })

    this.addFooter(1)
    return this.doc.output('blob')
  }

  generateStationsReport(stations: StationData[]): Blob {
    let y = this.addHeader('Izvještaj Pumpi', `Ukupno: ${stations.length} pumpi`)

    autoTable(this.doc, {
      startY: y,
      head: [['Šifra', 'Naziv', 'Grad', 'Proizvoda', 'Transakcija']],
      body: stations.map((s) => [
        s.sifra,
        s.naziv,
        s.grad,
        s.productsCount.toString(),
        s.salesCount.toString(),
      ]),
      theme: 'striped',
      headStyles: {
        fillColor: [59, 130, 246],
        textColor: 255,
        fontStyle: 'bold',
      },
      styles: {
        fontSize: 9,
        cellPadding: 4,
      },
    })

    this.addFooter(1)
    return this.doc.output('blob')
  }
}

// Excel Generator
export class ExcelReportGenerator {
  generateStationsExcel(stations: StationData[]): void {
    const ws = XLSX.utils.json_to_sheet(
      stations.map((s) => ({
        Šifra: s.sifra,
        Naziv: s.naziv,
        Grad: s.grad,
        'Broj Proizvoda': s.productsCount,
        'Broj Transakcija': s.salesCount,
      }))
    )

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Pumpe')

    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    saveAs(blob, `pumpe_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  generateProductsExcel(products: ProductData[]): void {
    const ws = XLSX.utils.json_to_sheet(
      products.map((p) => ({
        Šifra: p.sifra,
        Naziv: p.naziv,
        Kategorija: p.kategorija,
        'Jedinica Mjere': p.jedinicaMjere,
        'PDV Stopa': `${p.pdvStopa}%`,
      }))
    )

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Proizvodi')

    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    saveAs(blob, `proizvodi_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  generateInventoryExcel(data: Array<{ pumpa: string; proizvod: string; kolicina: number; vrijednost: number; status: string }>): void {
    const ws = XLSX.utils.json_to_sheet(
      data.map((d) => ({
        Pumpa: d.pumpa,
        Proizvod: d.proizvod,
        Količina: d.kolicina,
        Vrijednost: d.vrijednost,
        Status: d.status,
      }))
    )

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Zalihe')

    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    saveAs(blob, `zalihe_${new Date().toISOString().split('T')[0]}.xlsx`)
  }
}

// Helper to download PDF
export function downloadPDF(blob: Blob, filename: string): void {
  saveAs(blob, filename)
}
