import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Tex } from './FormulaRenderer'
import { Reveal } from './Reveal'
import { t } from '../i18n'

/** Two editorial panels leading to tests and worked problems. */
export function PracticeSection() {
  return (
    <section className="py-24 sm:py-32" aria-labelledby="practice-title">
      <div className="container-x">
        <Reveal>
          <h2 id="practice-title" className="headline max-w-[18ch] text-[clamp(40px,5.2vw,64px)]">{t('Bilimingizni mustahkamlang')}</h2>
        </Reveal>
        <div className="mt-14 grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
          <Reveal>
            <Link to="/testlar" className="group panel flex h-full flex-col justify-between gap-10 p-8 transition-colors duration-500 hover:bg-surface-2 sm:p-12">
              <div>
                <p className="text-[28px] font-[450] tracking-[-0.02em] sm:text-[34px]">{t('Testlar')}</p>
                <p className="mt-3 max-w-[38ch] text-[17px] leading-relaxed text-ink-2 sm:text-[19px]">
                  {t('Sinf va mavzu bo‘yicha testlar, avtomatik natija va har bir javob uchun izoh.')}
                </p>
              </div>
              <div className="flex flex-col gap-2.5" aria-hidden="true">
                {[t('Aylana'), t('Ellips'), t('Parabola')].map((o, i) => (
                  <div key={o} className={`flex h-12 items-center justify-between rounded-full border px-5 text-[16px] transition-transform duration-500 group-hover:translate-x-1 ${i === 1 ? 'border-[#34A853] bg-white' : 'border-line bg-white/60 text-ink-2'}`} style={{ transitionDelay: `${i * 40}ms` }}>
                    {String.fromCharCode(65 + i)}) {o}
                    {i === 1 && <Check size={18} className="text-[#34A853]" />}
                  </div>
                ))}
              </div>
              <span className="text-[16px] font-medium">{t('Testni boshlash')} <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span></span>
            </Link>
          </Reveal>
          <Reveal delay={0.08}>
            <Link to="/masalalar" className="group panel flex h-full flex-col justify-between gap-10 p-8 transition-colors duration-500 hover:bg-surface-2 sm:p-12">
              <div>
                <p className="text-[28px] font-[450] tracking-[-0.02em] sm:text-[34px]">{t('Masalalar')}</p>
                <p className="mt-3 max-w-[38ch] text-[17px] leading-relaxed text-ink-2 sm:text-[19px]">
                  {t('Berilgan, topish kerak, formula, yechish va javob — bosqichma-bosqich yechimlar.')}
                </p>
              </div>
              <div className="rounded-[24px] bg-white p-6 text-[18px]" aria-hidden="true">
                <Tex block tex="T = 2\pi\sqrt{\frac{l}{g}} \;\Rightarrow\; l = \frac{gT^2}{4\pi^2} \approx 0{,}25\,\text{m}" />
              </div>
              <span className="text-[16px] font-medium">{t('Masalalarni ko‘rish')} <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span></span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
