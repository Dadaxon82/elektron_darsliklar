import {
  Atom, CircuitBoard, Compass, Lightbulb, Magnet, Microscope, Moon, Rocket, Ruler, Satellite,
  Sigma, Sun, Telescope, Thermometer, Waves, Zap, type LucideProps,
} from 'lucide-react'
import type { ComponentType } from 'react'

type Icon = ComponentType<LucideProps>

// Custom icons drawn in the same 24px / 1.5 stroke language as Lucide
const svg = (paths: React.ReactNode): Icon =>
  function Custom({ size = 24, strokeWidth = 1.5, ...rest }: LucideProps) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...(rest as React.SVGProps<SVGSVGElement>)}>
        {paths}
      </svg>
    )
  }

const Pendulum = svg(<><path d="M5 3h14" /><path d="M12 3l4.2 12" /><circle cx="17" cy="17.2" r="2.4" /><path d="M12 3v11" strokeDasharray="1.5 2" opacity=".5" /><path d="M8.5 15.5a5 5 0 0 0 3.5 1.7" opacity=".5" /></>)
const Prism = svg(<><path d="M12 4 20 19H4z" /><path d="M2 12.5l7.3-.6" /><path d="M15 11.5l7-2.5M15.6 12.6l6.4.4M16 13.8l5.6 3" /></>)
const Lens = svg(<><path d="M12 3c2.3 2.6 2.3 15.4 0 18-2.3-2.6-2.3-15.4 0-18z" /><path d="M2 8h8M2 16h8M14 8l8 4M14 16l8-4" /></>)
const Planet = svg(<><circle cx="12" cy="12" r="5.2" /><path d="M5.2 14.6C2.4 16.4 1.4 18 2 19c1 1.6 6.6-.4 12.4-4.4S23 6.6 22 5c-.6-1-2.4-.8-4.8.4" /></>)
const Current = svg(<><path d="M3 12h3l2-5 3 10 3-10 3 10 2-5h2" /></>)

export interface WaveIcon {
  id: string
  name: string
  Icon: Icon
  to: string
}

// Clicking an icon opens a related lesson or simulation
export const waveIcons: WaveIcon[] = [
  { id: 'atom', name: 'Atom', Icon: Atom, to: '/darsliklar/fizika/11/massa-energiya' },
  { id: 'magnet', name: 'Magnit', Icon: Magnet, to: '/darsliklar/fizika/8' },
  { id: 'telescope', name: 'Teleskop', Icon: Telescope, to: '/darsliklar/astronomiya/11' },
  { id: 'planet', name: 'Sayyora', Icon: Planet, to: '/laboratoriya#solar' },
  { id: 'moon', name: 'Oy', Icon: Moon, to: '/darsliklar/astronomiya/11' },
  { id: 'sun', name: 'Quyosh', Icon: Sun, to: '/laboratoriya#solar' },
  { id: 'bulb', name: 'Lampochka', Icon: Lightbulb, to: '/laboratoriya#ohm' },
  { id: 'circuit', name: 'Elektr zanjiri', Icon: CircuitBoard, to: '/laboratoriya#ohm' },
  { id: 'pendulum', name: 'Mayatnik', Icon: Pendulum, to: '/laboratoriya#pendulum' },
  { id: 'wave', name: 'To‘lqin', Icon: Waves, to: '/darsliklar/fizika/10' },
  { id: 'thermo', name: 'Termometr', Icon: Thermometer, to: '/darsliklar/fizika/9/issiqlik-miqdori' },
  { id: 'prism', name: 'Prizma', Icon: Prism, to: '/laboratoriya#refraction' },
  { id: 'lens', name: 'Linza', Icon: Lens, to: '/laboratoriya#refraction' },
  { id: 'satellite', name: 'Sun’iy yo‘ldosh', Icon: Satellite, to: '/darsliklar/astronomiya/11' },
  { id: 'microscope', name: 'Mikroskop', Icon: Microscope, to: '/darsliklar/fizika/9' },
  { id: 'ruler', name: 'Chizg‘ich', Icon: Ruler, to: '/darsliklar/fizika/6/fizik-kattaliklar' },
  { id: 'rocket', name: 'Raketa', Icon: Rocket, to: '/darsliklar/fizika/10/nyuton-ikkinchi' },
  { id: 'compass', name: 'Kompas', Icon: Compass, to: '/darsliklar/fizika/8' },
  { id: 'current', name: 'Elektr toki', Icon: Current, to: '/darsliklar/fizika/8/om-qonuni' },
  { id: 'zap', name: 'Kuchlanish', Icon: Zap, to: '/laboratoriya#ohm' },
  { id: 'formula', name: 'Formula', Icon: Sigma, to: '/masalalar' },
]

export const accentCycle = ['#356BFF', '#8756E8', '#FF4949', '#FF8B32', '#FABC28', '#D94B91', '#34A853']
