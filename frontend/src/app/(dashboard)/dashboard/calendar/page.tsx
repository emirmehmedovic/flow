'use client'

import { useState } from 'react'
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  MapPin,
  Users,
  Truck,
  FileText,
  AlertTriangle,
} from 'lucide-react'

// Mock events
const events = [
  {
    id: '1',
    title: 'Isporuka goriva - Pumpa Sarajevo',
    date: '2024-12-05',
    time: '09:00',
    type: 'delivery',
    color: 'blue',
  },
  {
    id: '2',
    title: 'Inventura - Pumpa Zenica',
    date: '2024-12-06',
    time: '08:00',
    type: 'inventory',
    color: 'purple',
  },
  {
    id: '3',
    title: 'Dospijeće fakture FAK-2024-003',
    date: '2024-12-07',
    time: null,
    type: 'invoice',
    color: 'amber',
  },
  {
    id: '4',
    title: 'Sastanak sa dobavljačem',
    date: '2024-12-08',
    time: '14:00',
    type: 'meeting',
    color: 'emerald',
  },
  {
    id: '5',
    title: 'Isporuka goriva - Pumpa Mostar',
    date: '2024-12-10',
    time: '10:00',
    type: 'delivery',
    color: 'blue',
  },
]

const typeIcons: Record<string, typeof Truck> = {
  delivery: Truck,
  inventory: CalendarIcon,
  invoice: FileText,
  meeting: Users,
  alert: AlertTriangle,
}

const colorClasses: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-700 border-blue-200',
  purple: 'bg-purple-100 text-purple-700 border-purple-200',
  amber: 'bg-amber-100 text-amber-700 border-amber-200',
  emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  red: 'bg-red-100 text-red-700 border-red-200',
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2024, 11, 1)) // December 2024
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const adjustedFirstDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1 // Monday start

  const monthNames = [
    'Januar', 'Februar', 'Mart', 'April', 'Maj', 'Juni',
    'Juli', 'August', 'Septembar', 'Oktobar', 'Novembar', 'Decembar'
  ]

  const dayNames = ['Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub', 'Ned']

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const getEventsForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return events.filter((e) => e.date === dateStr)
  }

  const selectedEvents = selectedDate
    ? events.filter((e) => e.date === selectedDate)
    : events.slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kalendar</h1>
          <p className="text-slate-500 mt-1">Pregled događaja i rokova</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">
          <Plus className="w-4 h-4" />
          Novi Događaj
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr,350px] gap-6">
        {/* Calendar */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-slate-800">
              {monthNames[month]} {year}
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={prevMonth}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-slate-600" />
              </button>
              <button
                onClick={nextMonth}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-slate-600" />
              </button>
            </div>
          </div>

          {/* Day Names */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map((day) => (
              <div key={day} className="text-center text-sm font-medium text-slate-500 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty cells for days before month starts */}
            {Array.from({ length: adjustedFirstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square p-1" />
            ))}

            {/* Days of month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
              const dayEvents = getEventsForDate(day)
              const isSelected = selectedDate === dateStr
              const isToday = day === 3 && month === 11 && year === 2024 // Mock today

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`aspect-square p-1 rounded-xl transition-all ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : isToday
                      ? 'bg-blue-50 text-blue-600'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="h-full flex flex-col">
                    <span className={`text-sm font-medium ${isSelected ? 'text-white' : ''}`}>
                      {day}
                    </span>
                    {dayEvents.length > 0 && (
                      <div className="flex gap-0.5 mt-auto justify-center">
                        {dayEvents.slice(0, 3).map((event) => (
                          <div
                            key={event.id}
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? 'bg-white' : `bg-${event.color}-500`
                            }`}
                            style={{
                              backgroundColor: isSelected ? 'white' : 
                                event.color === 'blue' ? '#3b82f6' :
                                event.color === 'purple' ? '#a855f7' :
                                event.color === 'amber' ? '#f59e0b' :
                                event.color === 'emerald' ? '#10b981' : '#ef4444'
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Events Sidebar */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            {selectedDate
              ? `Događaji - ${new Date(selectedDate).toLocaleDateString('bs-BA')}`
              : 'Nadolazeći događaji'}
          </h3>

          <div className="space-y-3">
            {selectedEvents.length === 0 ? (
              <p className="text-slate-500 text-sm py-4 text-center">
                Nema događaja za ovaj datum
              </p>
            ) : (
              selectedEvents.map((event) => {
                const Icon = typeIcons[event.type] || CalendarIcon
                return (
                  <div
                    key={event.id}
                    className={`p-3 rounded-xl border ${colorClasses[event.color]}`}
                  >
                    <div className="flex items-start gap-3">
                      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{event.title}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs opacity-75">
                          <span>{event.date.split('-').reverse().join('.')}</span>
                          {event.time && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {event.time}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {!selectedDate && (
            <button className="w-full mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium">
              Vidi sve događaje
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
