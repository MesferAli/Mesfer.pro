import type { Metadata } from 'next'
import Link from 'next/link'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { report, assumptions, metrics, results, quantiles, correlations, strategies, indicators } from '@/data/research'
import { jsonLdString, SITE_URL, PERSON_ID } from '@/lib/seo'
import ReportActions from '../ReportActions'
import styles from '../research.module.css'

export const metadata: Metadata = {
 title: report.title,
 description: report.description,
 alternates:{canonical:report.path,languages:{ar:report.path}},
 openGraph:{type:'article',title:report.title,description:report.description,url:report.path,locale:'ar_SA',publishedTime:report.date,authors:[report.author]},
 twitter:{card:'summary',title:report.title,description:report.description},
}
function Table({headers,rows}:{headers:string[],rows:string[][]}){return <div className={styles.tableWrap}><table className={styles.table}><thead><tr>{headers.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{j===0?c:<bdi>{c}</bdi>}</td>)}</tr>)}</tbody></table></div>}
export default function ReportPage(){
 const pdfAvailable=existsSync(path.join(process.cwd(),'public',report.pdf))
 const codeAvailable=existsSync(path.join(process.cwd(),'public',report.code))
 return <article className={styles.article}>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLdString({'@context':'https://schema.org','@type':'Report',name:report.title,headline:report.title,description:report.description,identifier:report.id,version:report.version,inLanguage:'ar',datePublished:report.date,author:{'@id':PERSON_ID,'@type':'Person',name:report.author},mainEntityOfPage:SITE_URL+report.path,...(pdfAvailable?{encoding:{'@type':'MediaObject',contentUrl:SITE_URL+report.pdf,encodingFormat:'application/pdf'}}:{})})}}/>
 <div className={styles.breadcrumb}><Link href="/research">الأبحاث والتقارير</Link> / اقتصاديات التقنية / <bdi>{report.id}</bdi></div>
 <h1>{report.title}</h1><p className={styles.lead}>{report.description}</p>
 <div className={styles.meta}><span>{report.author}</span><time dateTime={report.date}>{report.dateLabel}</time><span>الإصدار {report.version}</span><span>الأفق التحليلي 2027–2029</span></div>
 <ReportActions pdfAvailable={pdfAvailable} codeAvailable={codeAvailable} pdf={report.pdf} code={report.code}/>
 <div className={styles.note}>هذه دراسة محاكاة اقتصادية افتراضية وليست قياسًا ميدانيًا.</div>
 <nav className={styles.toc} aria-label="محتويات التقرير">{[['context','السياق'],['model','تصميم المحاكاة'],['results','النتائج'],['sensitivity','الحساسية'],['strategies','الاستراتيجيات'],['decisions','القرارات'],['method','الملحق الفني']].map(([id,t])=><a key={id} href={'#'+id}>{t}</a>)}</nav>
 <h2 id="context">01 | نقطة التحول: من الساعات إلى القيمة</h2><p>لم يعد السؤال فقط: كم ساعة يحتاج تنفيذ المشروع؟ بل كم يكلف تسليم مخرج مقبول، ومن يحتفظ بالوفر الناتج عن الإنتاجية؟</p><p>تتيح مواد أوراكل المرجعية FSCR لوكلاء البرمجة دعم تخطيط التهيئة وتنفيذ المهام المدعومة والتحقق منها. لا تعني بناء جميع الوحدات من الصفر أو الاستغناء عن الخبرة البشرية، وهي مواد مرجعية منفصلة عن ميزات المنتج المدعومة رسميًا.</p><Table headers={['الدراسة','النتيجة']} rows={[[ 'Cui et al. — ثلاث تجارب، 4,867 مطورًا','+26.08% في المهام المنجزة'],['METR — 16 مطورًا خبيرًا، 246 مهمة','+19% في زمن الإنجاز']]}/><p>الدراستان في سياق تطوير البرمجيات ولا تثبتان وفرًا لمشروع أنظمة مؤسسية كامل. فرضية الدراسة: تحسن الإنتاجية ليس كافيًا لحماية الربحية إذا انخفض السعر قبل تحقق الوفر المالي.</p>
 <h2 id="model">02 | تصميم المحاكاة الاقتصادية</h2><p>مشروع افتراضي بسعر مليون ريال، وتكلفة تنفيذ 700 ألف ريال (560 ألف تكلفة بشرية، و140 ألف تكاليف مباشرة أخرى)، ومجمل ربح 300 ألف ريال وهامش 30%.</p>
 <Table headers={['المتغير','الأدنى','المنوال','الأعلى']} rows={assumptions}/>
 <p>توزيع مثلثي مستقل لكل متغير، 10,000 سحب باستخدام NumPy وبذرة 20261206. المنوال افتراضي وليس تقديرًا سوقيًا. مرونة الطلب مخصصة لاختبار حجم الأعمال ولا تدخل في الربح لكل مشروع. تُحتسب زيادة ساعات العمل بالكامل عند تراجع الإنتاجية؛ أما الساعات الموفرة فلا تتحول جميعها بالضرورة إلى وفر نقدي.</p>
 <h2 id="results">03 | النتائج الكمية</h2>
 <div className={styles.statGrid}>{metrics.map(([name,v,detail])=><div className={styles.stat} key={name}><small>{name}</small><b dir="ltr">{v}</b><small>{detail}</small></div>)}</div>
 <Table headers={['المؤشر','قبل','بعد — الوسيط']} rows={results}/>
 <Table headers={['المؤشر (ألف ريال)','P5','P50','P95']} rows={quantiles}/>
 <div className={styles.note}>في 83.03% من الحالات التي خفضت تكلفة التنفيذ، تراجع مبلغ ربح المورد. الوسائط مستقلة، والنسب تصف التوزيعات المفترضة لا احتمالات نجاح السوق.</div>
 <h2 id="sensitivity">04 | تحليل الحساسية</h2><p>أظهر النموذج أن خفض سعر البيع وتغير ساعات العمل هما العاملان الأقوى ارتباطًا بمجمل الربح ضمن نطاقات المحاكاة.</p><Table headers={['المتغير','ارتباط سبيرمان']} rows={correlations}/>
 <p>فجوة تحويل الإنتاجية إلى قيمة: الفرق بين الساعات الموفرة تقنيًا والوفر المالي الصافي المحقق، ثم بين الوفر وحصة المورد منه بعد تخفيض السعر. هذه ارتباطات داخل نموذج افتراضي لا علاقات سببية مقاسة.</p>
 <h2 id="strategies">05 | أربع استراتيجيات لحماية الربحية</h2><Table headers={['الاستراتيجية','وسيط الربح (ألف ريال)','تجاوز ربح المرجع']} rows={strategies}/>
 <p>حماية الأسعار: ضرب نسبة التخفيض الأصلية في 0.4. تعظيم الوفر: رفع التحويل المالي إلى 100% للساعات الموفرة. لا تشمل النتائج تكلفة تنفيذ الاستراتيجيات نفسها.</p><p>الاستراتيجية المتكاملة رفعت وسيط الربح إلى 316.1 ألف ريال، لكنها لم تضمن تجاوز الربح السابق في كل الحالات.</p>
 <h2 id="decisions">06 | من التحليل إلى قرار مجلس الإدارة</h2><Table headers={['المؤشر','القرار']} rows={[[ 'إيراد بيع ساعات العمل','إعادة تصميم الإيرادات حول نتائج قابلة للقياس'],['ساعات موفرة دون وفر','إعادة توزيع الطاقة والموارد'],['ضغط الأسعار','تطوير خدمات تخصصية وملكية فكرية'],['إعادة العمل والعيوب','الاستثمار في الاختبار والتحقق المستقل'],['انخفاض ربح المشروع','اختبار جدوى زيادة حجم الأعمال والسيولة']]}/>
 <p>للعميل: تحديث تقديرات التكلفة التاريخية، وربط الأسعار بالمخرجات المقبولة وتعقيدها، وفحص جودة المحركات والضوابط الأمنية والملكية الفكرية والتكلفة الكلية لدورة الحياة.</p><p>مثال افتراضي: عند خفض 50% من ساعات 60% من العمل وتحويل 75% منها إلى وفر مالي، وتكلفة إضافية 48 ألف ريال، يكون صافي الوفر 78 ألف ريال. سعر حماية الربح السابق هو 922 ألف ريال. وعند سعر 900 ألف ريال يصبح الربح 278 ألفًا بهامش 30.9%، ويلزم نمو حجم المشاريع بنحو 7.9% لاستعادة مبلغ الربح السابق بشرط توافر الطلب والطاقة والتمويل.</p>
 <h2 id="method">07 | الملحق الفني وقابلية إعادة الاختبار</h2><p>A نسبة العمل المؤهل، H خفض الساعات (سالب عند زيادتها)، R نسبة تحويل الوفر، I تكلفة الأدوات، Q تكلفة الجودة، D نسبة الخصم. معامل التحويل R* يساوي R عند H غير سالب و1 عند H سالب.</p><code className={styles.formula}>{'S = 560,000 × A × H × R* − I − Q\nC = 700,000 − S\nP = 1,000,000 × (1 − D)\nG = P − C   |   M = G / P'}</code><p>سعر حماية الربح = C + 300,000. زيادة الحجم اللازمة = max(0, 300,000 / G − 1) عندما يكون G موجبًا. نسبة استحواذ المورد على الوفر = (S − D × 1,000,000) / S عندما يكون S موجبًا.</p>
 <Table headers={['مؤشر EIAM المقترح','التعريف']} rows={indicators}/>
 <h2>المراجع</h2><ul><li>Oracle, Fusion Setup and Configuration Registry (26D)، الوثائق الرسمية والمستودع المرجعي.</li><li>Cui et al. (2026), Management Science 72(11), 9408–9420. <a className={styles.textLink} href="https://doi.org/10.1287/mnsc.2025.00535">DOI</a></li><li>METR (2025), Early-2025 AI and Experienced Open-Source Developers.</li></ul>
 <div className={styles.note}>{report.disclaimer}</div><p className={styles.small}>إطار الأثر الاقتصادي والمؤشرات المقترحة ليست معايير صناعية معتمدة. <Link className={styles.textLink} href="/research/methodology">المنهجية البحثية</Link></p>
 </article>
}
