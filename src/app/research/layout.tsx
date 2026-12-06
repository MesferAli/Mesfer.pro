import Link from 'next/link'
import styles from './research.module.css'

export default function ResearchLayout({children}:{children:React.ReactNode}) {
  return <div lang="ar" dir="rtl" className={styles.research}>
    <header className={styles.nav}><div className={styles.wrap}><div className={styles.navInner}>
      <Link href="/research" className={styles.brand}><span className={styles.mark} aria-hidden="true">MQ</span><span>من التقنية إلى القيمة<br/><small dir="ltr">EIAM RESEARCH</small></span></Link>
      <nav className={styles.navLinks} aria-label="التنقل البحثي"><Link href="/ar">الموقع الرئيسي</Link><Link href="/research">الأبحاث والتقارير</Link><Link href="/research/methodology">المنهجية</Link></nav>
    </div></div></header>
    <main>{children}</main>
    <footer className={styles.footer}><div className={styles.wrap}>© مسفر علي العتيبي · أبحاث مستقلة · <Link href="/research/methodology">منهجية تقييم الأثر الاقتصادي</Link></div></footer>
  </div>
}
