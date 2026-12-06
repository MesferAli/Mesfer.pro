import type { Metadata } from 'next'
import Link from 'next/link'
import { report } from '@/data/research'
import styles from './research.module.css'
export const metadata: Metadata = {
  title: 'الأبحاث والتقارير | EIAM Research',
  description: 'أبحاث مستقلة في اقتصاديات التقنية والاستثمار الرقمي واستراتيجية الأعمال في السوق السعودي.',
  alternates: { canonical: '/research', languages: { ar: '/research' } },
  openGraph: { title: 'الأبحاث والتقارير | EIAM Research', description: 'من التقنية إلى القيمة', url: '/research', locale: 'ar_SA', type: 'website' },
}
const categories = ['الكل', 'اقتصاديات التقنية', 'استراتيجية الشركات', 'مستقبل السوق', 'الحوكمة', 'التحول الرقمي']
export default function ResearchPage({searchParams}:{searchParams:{category?:string}}) {
  const current = categories.includes(searchParams.category || '') ? searchParams.category! : 'الكل'
  const visible = current === 'الكل' || current === report.category
  return <div className={styles.wrap}>
    <section className={styles.hero}><div className={styles.eyebrow} dir="ltr">MQ / RESEARCH & INSIGHTS</div><h1>الأبحاث والتقارير</h1><p className={styles.lead}>أبحاث مستقلة في اقتصاديات التقنية، واستراتيجية الأعمال، وتخصيص رأس المال. من التقنية إلى القيمة.</p></section>
    <nav className={styles.filter} aria-label="تصنيف التقارير">{categories.map(c=><Link key={c} href={c==='الكل'?'/research':'/research?category='+encodeURIComponent(c)} aria-current={current===c?'true':undefined}>{c}</Link>)}</nav>
    <section className={styles.section} aria-label="التقارير المنشورة">
      {visible ? <article className={styles.feature}><div className={styles.copy}><div className={styles.eyebrow}>أحدث الأبحاث · <bdi>{report.id}</bdi></div><h2><Link href={report.path}>{report.title}</Link></h2><p>{report.description}</p><div className={styles.meta}><time dateTime={report.date}>{report.dateLabel}</time><span>8 صفحات</span><span>محاكاة اقتصادية</span></div><Link className={styles.button} href={report.path}>اقرأ الدراسة</Link></div><div className={styles.cover} aria-hidden="true"><small dir="ltr">MQ / EIAM · 001</small><strong>أثر الوكلاء الأذكياء على اقتصاديات المشاريع التقنية</strong><em>10,000 حالة افتراضية · من التقنية إلى القيمة</em></div></article> : <div className={styles.panel}>لا توجد تقارير منشورة في هذا التصنيف حاليًا. <Link className={styles.textLink} href="/research">عرض جميع التقارير</Link></div>}
    </section>
    <section className={styles.section}><div className={styles.grid}><article className={styles.tile}><h3>منهجية تقييم الأثر الاقتصادي</h3><p>الإطار البحثي وضوابط الأدلة والقياس وقابلية إعادة الاختبار.</p><Link href="/research/methodology">تعرّف على المنهجية</Link></article><article className={styles.tile}><h3>بعين مجلس الإدارة</h3><p>قراءة القرارات التقنية والاستثمارية من منظور القيمة الاقتصادية. تقارير قادمة.</p></article><article className={styles.tile}><h3>الأدوات الاقتصادية</h3><p>نماذج تفاعلية لاتخاذ القرار. قيد التطوير.</p></article></div></section>
    <section className={styles.section}><div className={styles.panel}><h2>تلقي الدراسات القادمة</h2><p>أرسل طلب اشتراك بريدي لتلقي إصدارات الأبحاث الجديدة. يتم تأكيد الاشتراك بعد مراجعة طلبك.</p><a className={styles.button} href="mailto:Contact@mesfer.pro?subject=EIAM%20Research%20Subscription">إرسال طلب الاشتراك بالبريد</a><p className={styles.small}>يفتح الرابط تطبيق البريد؛ لا تُجمع عناوين البريد على هذه الصفحة ولا يُؤكّد الاشتراك تلقائيًا.</p></div></section>
  </div>
}
