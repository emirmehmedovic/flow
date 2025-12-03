'use client'

import { Cloud, Sun, CloudRain, Wind, Droplets, Thermometer } from 'lucide-react'

interface WeatherData {
  grad: string
  temperatura: number
  opis: string
  vlaznost: number
  vjetar: number
  icon: 'sun' | 'cloud' | 'rain'
}

const weatherData: WeatherData[] = [
  { grad: 'Sarajevo', temperatura: 8, opis: 'Oblačno', vlaznost: 75, vjetar: 12, icon: 'cloud' },
  { grad: 'Zenica', temperatura: 7, opis: 'Sunčano', vlaznost: 65, vjetar: 8, icon: 'sun' },
  { grad: 'Mostar', temperatura: 12, opis: 'Sunčano', vlaznost: 55, vjetar: 15, icon: 'sun' },
  { grad: 'Tuzla', temperatura: 6, opis: 'Kiša', vlaznost: 85, vjetar: 20, icon: 'rain' },
]

const WeatherIcon = ({ type }: { type: 'sun' | 'cloud' | 'rain' }) => {
  switch (type) {
    case 'sun':
      return <Sun className="w-8 h-8 text-amber-500" />
    case 'cloud':
      return <Cloud className="w-8 h-8 text-slate-400" />
    case 'rain':
      return <CloudRain className="w-8 h-8 text-blue-500" />
  }
}

export default function WeatherWidget() {
  const mainCity = weatherData[0]

  return (
    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-5 text-white">
      {/* Main City */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-blue-100 text-sm">Vrijeme</p>
          <h3 className="text-2xl font-bold mt-1">{mainCity.grad}</h3>
          <p className="text-blue-100">{mainCity.opis}</p>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end gap-2">
            <WeatherIcon type={mainCity.icon} />
            <span className="text-4xl font-bold">{mainCity.temperatura}°</span>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-1.5">
          <Droplets className="w-4 h-4 text-blue-200" />
          <span className="text-sm">{mainCity.vlaznost}%</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Wind className="w-4 h-4 text-blue-200" />
          <span className="text-sm">{mainCity.vjetar} km/h</span>
        </div>
      </div>

      {/* Other Cities */}
      <div className="pt-4 border-t border-blue-400/30">
        <div className="grid grid-cols-3 gap-3">
          {weatherData.slice(1).map((city) => (
            <div key={city.grad} className="text-center">
              <p className="text-xs text-blue-200">{city.grad}</p>
              <div className="flex items-center justify-center gap-1 mt-1">
                <Thermometer className="w-3 h-3 text-blue-200" />
                <span className="text-sm font-semibold">{city.temperatura}°</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
