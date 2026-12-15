import { Component, type ReactNode } from 'react'
import { t } from '../i18n'

/** Keeps a crash in one part of the page from blanking the whole site. */
export class ErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e: unknown) {
    console.error(e)
  }
  render() {
    if (!this.state.failed) return this.props.children
    return this.props.fallback !== undefined ? this.props.fallback : (
      <div className="container-x py-24 text-center">
        <p className="text-[20px] text-ink">{t('Bu qismni ko‘rsatib bo‘lmadi.')}</p>
        <button type="button" className="btn btn-outline mt-6" onClick={() => location.reload()}>{t('Sahifani yangilash')}</button>
      </div>
    )
  }
}
