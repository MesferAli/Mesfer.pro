'use client'
import { useState } from 'react'
import styles from './research.module.css'
export default function ReportActions({pdfAvailable,codeAvailable,pdf,code}:{pdfAvailable:boolean,codeAvailable:boolean,pdf:string,code:string}){
  const [status,setStatus]=useState('')
  async function copy(){try{await navigator.clipboard.writeText(window.location.href);setStatus('تم نسخ رابط الدراسة.')}catch{setStatus('يمكنك نسخ الرابط من شريط العنوان.')}}
  return <><div className={styles.actions}>
    {pdfAvailable && <a className={styles.button} href={pdf} download>تحميل التقرير PDF</a>}
    {codeAvailable && <a className={styles.secondary+' '+styles.button} href={code} download>كود إعادة الاختبار</a>}
    <button type="button" className={styles.share} onClick={()=>window.print()}>طباعة / حفظ PDF</button>
    <button type="button" className={styles.share} onClick={copy}>نسخ الرابط</button>
    <a className={styles.share} href={'https://x.com/intent/tweet?url='+encodeURIComponent('https://mesfer.pro/research/eiam-001')+'&text='+encodeURIComponent('أثر الوكلاء الأذكياء على اقتصاديات وتسعير المشاريع التقنية | EIAM-001')} target="_blank" rel="noopener noreferrer">مشاركة على X</a>
  </div><p role="status" className={styles.small}>{status}</p>{!pdfAvailable&&<p className={styles.small}>النسخة المصممة الأصلية بصيغة PDF ستُتاح بعد إضافة الملف إلى الموقع. يمكن حاليًا حفظ نسخة القراءة عبر الطباعة.</p>}</>
}
