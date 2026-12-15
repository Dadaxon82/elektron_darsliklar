// Formulas and diagrams for the hero background. Every formula is a correct school-curriculum
// relation (mechanics → astronomy). They are drawn on a canvas as plain Unicode text, which is
// far cheaper than live KaTeX nodes, so many of them can move at 60 fps.

export const formulas: string[] = [
  // mechanics
  'F = ma', 'v = v₀ + at', 's = v₀t + at²/2', 'Eₖ = mv²/2', 'Eₚ = mgh', 'p = mv', 'F = G·m₁m₂/r²', 'a = v²/r',
  'T = 2π√(l/g)', 'p = F/S', 'T = 2π√(m/k)', 'F = −kx', 'A = Fs·cos α', 'N = A/t', 'ρ = m/V', 'Fₐ = ρgV',
  'p = ρgh', 'v = s/t', 'FΔt = Δp', 'M = Fd',
  // electricity and magnetism
  'U = IR', 'P = UI', 'Q = I²Rt', 'F = k·q₁q₂/r²', 'E = F/q', 'C = q/U', 'Φ = BS·cos α', 'ε = −ΔΦ/Δt',
  'W = CU²/2', 'F = qvB·sin α', 'R = ρl/S', 'I = q/t', 'F = BIl·sin α', 'T = 2π√(LC)', 'W = LI²/2',
  // thermodynamics
  'pV = νRT', 'Q = cmΔT', 'Q = λm', 'Q = rm', 'ΔU = Q − A', 'η = A/Q₁', 'η = 1 − T₂/T₁', 'E = 3kT/2', 'Q = qm',
  // waves and optics
  'v = λν', 'ν = 1/T', 'ω = 2πν', 'n = c/v', 'n₁ sin θ₁ = n₂ sin θ₂', '1/F = 1/d + 1/f', 'D = 1/F',
  'x = A cos(ωt + φ₀)', 'd sin θ = kλ',
  // modern physics
  'E = mc²', 'E = hν', 'λ = h/p', 'E = hc/λ', 'Δx·Δp ≥ ħ/2', 'hν = A + mv²/2', 'N = N₀·2^(−t/T)',
  // astronomy
  'v = √(GM/r)', 'v₂ = √(2GM/r)', 'T² = 4π²a³/GM', 'g = GM/R²', 'L = 4πR²σT⁴', 'T₁²/T₂² = a₁³/a₂³',
  'v = H₀r', 'λₘₐₓT = b',
]

export const symbols: string[] = ['π', 'λ', 'Ω', 'α', 'β', 'γ', 'Δ', 'Σ', '∫', '∞', 'μ', 'θ', 'φ', 'ω', 'ħ', '∇', 'ε', 'ν']

const s = (w: number, h: number, body: string) =>
  `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`

/** Miniature scientific drawings (stroke = currentColor). */
export const diagrams: string[] = [
  // atom with three orbitals
  s(64, 64, '<ellipse cx="32" cy="32" rx="28" ry="10"/><ellipse cx="32" cy="32" rx="28" ry="10" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="28" ry="10" transform="rotate(120 32 32)"/><circle cx="32" cy="32" r="3" fill="currentColor"/>'),
  // sine wave on an axis
  s(96, 40, '<path d="M2 20h92" opacity=".5"/><path d="M2 20C10 2 18 2 26 20S42 38 50 20 66 2 74 20 90 38 94 26"/>'),
  // coordinate axes with a parabola
  s(64, 64, '<path d="M8 58V6M4 10l4-4 4 4M8 58h52M56 54l4 4-4 4"/><path d="M12 54C22 54 28 50 34 40S46 14 56 10" opacity=".8"/>'),
  // vector addition
  s(72, 52, '<path d="M6 46L40 40M36 37l4 3-4 3"/><path d="M40 40L62 8M58 9l4-1-1 4"/><path d="M6 46L62 8" stroke-dasharray="3 3"/>'),
  // pendulum
  s(56, 68, '<path d="M8 4h40"/><path d="M28 4l12 44"/><circle cx="41.5" cy="53" r="6"/><path d="M28 4v48" stroke-dasharray="2 3" opacity=".5"/><path d="M28 30a10 10 0 0 0 5 -1" opacity=".7"/>'),
  // converging lens ray diagram
  s(100, 48, '<path d="M2 24h96" opacity=".5"/><path d="M50 4c4 6 4 34 0 40c-4-6-4-34 0-40z"/><path d="M4 12h46l44 24M4 24h92" opacity=".85"/><circle cx="74" cy="24" r="1.5" fill="currentColor"/>'),
  // planetary orbit with focus
  s(88, 56, '<ellipse cx="44" cy="28" rx="40" ry="22"/><circle cx="30" cy="28" r="4" fill="currentColor"/><circle cx="82" cy="22" r="2.5"/>'),
  // magnetic field lines of a bar magnet
  s(92, 56, '<rect x="32" y="22" width="28" height="12" rx="2"/><path d="M32 28C14 6 78 6 60 28M32 28C6 -6 86 -6 60 28M32 28C14 50 78 50 60 28M32 28C6 62 86 62 60 28" opacity=".75"/>'),
  // light wave: E and B fields
  s(100, 52, '<path d="M2 26h96" opacity=".4"/><path d="M2 26C12 4 22 4 32 26S52 48 62 26 82 4 92 26"/><path d="M2 26C12 36 22 36 32 26S52 16 62 26 82 36 92 26" opacity=".55"/>'),
  // geometric construction: triangle in a circle
  s(64, 64, '<circle cx="32" cy="34" r="24"/><path d="M32 10L53 46H11z"/><circle cx="32" cy="34" r="1.5" fill="currentColor"/>'),
  // small graph x(t)
  s(80, 52, '<path d="M6 46V4M6 46h70"/><path d="M6 30C16 8 22 8 30 26S44 44 54 30 68 18 74 24" opacity=".85"/>'),
]
