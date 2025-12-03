import {
  HelpCircle,
  Book,
  MessageCircle,
  Mail,
  Phone,
  ExternalLink,
  ChevronRight,
  Search,
  FileText,
  Video,
  Zap,
} from 'lucide-react'
import Link from 'next/link'

const quickLinks = [
  {
    title: 'Početak Rada',
    description: 'Naučite osnove korištenja Flow platforme',
    icon: Zap,
    href: '#getting-started',
  },
  {
    title: 'Video Tutorijali',
    description: 'Pogledajte video upute za sve funkcionalnosti',
    icon: Video,
    href: '#tutorials',
  },
  {
    title: 'Dokumentacija',
    description: 'Detaljna tehnička dokumentacija',
    icon: Book,
    href: '#docs',
  },
  {
    title: 'FAQ',
    description: 'Često postavljana pitanja',
    icon: FileText,
    href: '#faq',
  },
]

const faqs = [
  {
    question: 'Kako dodati novu pumpu?',
    answer: 'Idite na Pumpe > Kliknite "Nova Pumpa" > Popunite formu sa podacima o pumpi > Sačuvajte.',
  },
  {
    question: 'Kako uvesti podatke iz CSV fajla?',
    answer: 'Idite na Import > Odaberite tip podataka > Preuzmite template > Popunite template > Uploadujte fajl.',
  },
  {
    question: 'Šta znači CCC (Cash Conversion Cycle)?',
    answer: 'CCC mjeri koliko dana traje da se novac uložen u zalihe vrati kroz prodaju. Formula: CCC = DIO + DSO - DPO. Manji broj je bolji.',
  },
  {
    question: 'Kako generirati izvještaj?',
    answer: 'Idite na Izvještaji > Odaberite tip izvještaja > Kliknite "Generiši" > PDF/Excel će se automatski preuzeti.',
  },
  {
    question: 'Kako podesiti alerte za niske zalihe?',
    answer: 'Idite na Postavke > Notifikacije > Uključite "Stockout Alert" > Podesite minimalne nivoe zaliha po proizvodu.',
  },
]

export default function HelpPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pomoć & Podrška</h1>
        <p className="text-slate-500 mt-1">
          Pronađite odgovore i naučite kako koristiti Flow platformu
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="Pretražite pomoć..."
          className="w-full px-4 py-3 pl-12 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickLinks.map((link) => (
          <a
            key={link.title}
            href={link.href}
            className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
              <link.icon className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
              {link.title}
            </h3>
            <p className="text-sm text-slate-500 mt-1">{link.description}</p>
          </a>
        ))}
      </div>

      {/* FAQ Section */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800">Često Postavljana Pitanja</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {faqs.map((faq, idx) => (
            <details key={idx} className="group">
              <summary className="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-slate-50">
                <span className="font-medium text-slate-800">{faq.question}</span>
                <ChevronRight className="w-5 h-5 text-slate-400 group-open:rotate-90 transition-transform" />
              </summary>
              <div className="px-6 pb-4 text-slate-600">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>

      {/* Contact Support */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center mb-4">
            <MessageCircle className="w-6 h-6 text-emerald-600" />
          </div>
          <h3 className="font-semibold text-slate-800 mb-2">Live Chat</h3>
          <p className="text-sm text-slate-500 mb-4">
            Razgovarajte sa našim timom u realnom vremenu
          </p>
          <button className="text-sm text-emerald-600 font-medium hover:text-emerald-700 flex items-center gap-1">
            Pokreni Chat
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
            <Mail className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="font-semibold text-slate-800 mb-2">Email Podrška</h3>
          <p className="text-sm text-slate-500 mb-4">
            Pošaljite nam email, odgovaramo u roku 24h
          </p>
          <a
            href="mailto:support@flowpetrol.ba"
            className="text-sm text-blue-600 font-medium hover:text-blue-700 flex items-center gap-1"
          >
            support@flowpetrol.ba
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center mb-4">
            <Phone className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="font-semibold text-slate-800 mb-2">Telefonska Podrška</h3>
          <p className="text-sm text-slate-500 mb-4">
            Pon-Pet, 08:00 - 17:00
          </p>
          <a
            href="tel:+38733123456"
            className="text-sm text-purple-600 font-medium hover:text-purple-700 flex items-center gap-1"
          >
            +387 33 123 456
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Keyboard Shortcuts */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Prečice na Tastaturi</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { keys: ['⌘', 'K'], action: 'Pretraga' },
            { keys: ['⌘', 'N'], action: 'Novi unos' },
            { keys: ['⌘', 'S'], action: 'Sačuvaj' },
            { keys: ['⌘', 'P'], action: 'Štampaj' },
            { keys: ['⌘', '/'], action: 'Pomoć' },
            { keys: ['Esc'], action: 'Zatvori' },
            { keys: ['⌘', '1-7'], action: 'Navigacija' },
            { keys: ['⌘', 'E'], action: 'Export' },
          ].map((shortcut, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
              <span className="text-sm text-slate-600">{shortcut.action}</span>
              <div className="flex items-center gap-1">
                {shortcut.keys.map((key, i) => (
                  <kbd
                    key={i}
                    className="px-2 py-1 bg-white border border-slate-200 rounded text-xs font-mono text-slate-700"
                  >
                    {key}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Version Info */}
      <div className="text-center text-sm text-slate-500">
        <p>Flow Analytics v1.0.0</p>
        <p className="mt-1">
          <a href="#" className="text-blue-600 hover:text-blue-700">Changelog</a>
          {' • '}
          <a href="#" className="text-blue-600 hover:text-blue-700">Privacy Policy</a>
          {' • '}
          <a href="#" className="text-blue-600 hover:text-blue-700">Terms of Service</a>
        </p>
      </div>
    </div>
  )
}
