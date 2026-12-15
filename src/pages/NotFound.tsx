import { Link } from 'react-router-dom'
import { t } from '../i18n'

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="display mt-4 text-[clamp(40px,6vw,72px)]">{t('Sahifa topilmadi')}</h1>
      <p className="mt-4 text-[19px] text-ink-2">{t('Bu manzil mavjud emas yoki ko‘chirilgan.')}</p>
      <Link to="/" className="btn btn-dark btn-lg mt-10">{t('Bosh sahifaga qaytish')}</Link>
    </div>
  )
}
