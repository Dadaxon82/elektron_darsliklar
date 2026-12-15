// Formulas and diagrams for the hero background. Every formula is a correct school-curriculum
// relation (mechanics → astronomy), written in TeX. `npm run formulas` typesets them once with
// MathJax into self-contained SVG (src/components/formulaSvg.generated.ts), which the hero draws
// on a canvas: real typeset maths at the cost of a plain image.

export const formulas: string[] = [
  // mechanics
  'F = ma', 'v = v_0 + at', 's = v_0t + \\dfrac{at^2}{2}', 'E_k = \\dfrac{mv^2}{2}', 'E_p = mgh', 'p = mv',
  'F = G\\dfrac{m_1m_2}{r^2}', 'a = \\dfrac{v^2}{r}', 'T = 2\\pi\\sqrt{\\dfrac{l}{g}}', 'P = \\dfrac{F}{S}',
  'T = 2\\pi\\sqrt{\\dfrac{m}{k}}', 'F = -kx', 'A = Fs\\cos\\alpha', 'N = \\dfrac{A}{t}', '\\rho = \\dfrac{m}{V}',
  'F_A = \\rho gV', 'p = \\rho gh', 'v = \\dfrac{s}{t}', 'F\\Delta t = \\Delta p', 'M = Fd',
  // electricity and magnetism
  'U = IR', 'P = UI', 'Q = I^2Rt', 'F = k\\dfrac{q_1q_2}{r^2}', 'E = \\dfrac{F}{q}', 'C = \\dfrac{q}{U}',
  '\\Phi = BS\\cos\\alpha', '\\varepsilon = -\\dfrac{\\Delta\\Phi}{\\Delta t}', 'W = \\dfrac{CU^2}{2}', 'F = qvB\\sin\\alpha',
  'R = \\rho\\dfrac{l}{S}', 'I = \\dfrac{q}{t}', 'F = BIl\\sin\\alpha', 'T = 2\\pi\\sqrt{LC}', 'W = \\dfrac{LI^2}{2}',
  // thermodynamics
  'pV = \\nu RT', 'Q = cm\\Delta T', 'Q = \\lambda m', 'Q = rm', '\\Delta U = Q - A', '\\eta = \\dfrac{A}{Q_1}',
  '\\eta = 1 - \\dfrac{T_2}{T_1}', 'E = \\tfrac{3}{2}kT', 'Q = qm',
  // waves and optics
  'v = \\lambda\\nu', '\\nu = \\dfrac{1}{T}', '\\omega = 2\\pi\\nu', 'n = \\dfrac{c}{v}', 'n_1\\sin\\theta_1 = n_2\\sin\\theta_2',
  '\\dfrac{1}{F} = \\dfrac{1}{d} + \\dfrac{1}{f}', 'D = \\dfrac{1}{F}', 'x = A\\cos(\\omega t + \\varphi_0)', 'd\\sin\\theta = k\\lambda',
  // modern physics
  'E = mc^2', 'E = h\\nu', '\\lambda = \\dfrac{h}{p}', 'E = \\dfrac{hc}{\\lambda}', '\\Delta x\\,\\Delta p \\ge \\dfrac{\\hbar}{2}',
  'h\\nu = A + \\dfrac{mv^2}{2}', 'N = N_0\\,2^{-t/T}', 'E_n = -\\dfrac{13{,}6\\ \\text{eV}}{n^2}',
  // astronomy
  'v = \\sqrt{\\dfrac{GM}{r}}', 'v_2 = \\sqrt{\\dfrac{2GM}{r}}', 'T^2 = \\dfrac{4\\pi^2a^3}{GM}', 'g = \\dfrac{GM}{R^2}',
  'L = 4\\pi R^2\\sigma T^4', '\\dfrac{T_1^2}{T_2^2} = \\dfrac{a_1^3}{a_2^3}', 'v = H_0 r', '\\lambda_{\\max}T = b',
]

export const symbols: string[] = ['\\pi', '\\lambda', '\\Omega', '\\alpha', '\\beta', '\\gamma', '\\Delta', '\\sum', '\\int', '\\infty', '\\mu', '\\theta', '\\varphi', '\\omega', '\\hbar', '\\vec F', '\\nabla']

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
