'use client'
import { useState } from 'react'
import {questions, unknown, validate, version} from '@/lib/market-survey'
export default function MarketSurvey(){
 const [answers,setAnswers]=useState<Record<string,string|string[]>>({})
 const [invite,setInvite]=useState('')
 const [consent,setConsent]=useState(false)
 const [status,setStatus]=useState('');const [busy,setBusy]=useState(false);const [done,setDone]=useState(false)
 const count=questions.filter(q=>Array.isArray(answers[q.id])?(answers[q.id] as string[]).length>0:!!answers[q.id]).length
 async function submit(e:React.FormEvent){e.preventDefault();if(!consent||!validate(answers)||!/^[a-f0-9]{32}$/i.test(invite.trim())){setStatus('يرجى إكمال الأسئلة المطلوبة والموافقة على المشاركة.');return}setBusy(true);setStatus('');try{
 const r=await fetch('/api/research/digital-market-2029',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({answers,consent,version,invite:invite.trim()})})
 if(!r.ok){setStatus(r.status===503?'لم يُفتح استقبال المشاركات بعد. لم تُحفظ إجابتك.':r.status===409?'سبق استخدام رمز الدعوة.':r.status===403?'رمز الدعوة غير صالح.':'تعذر حفظ الإجابة. يرجى المحاولة مرة أخرى.');return}setDone(true);setAnswers({})
 }catch{setStatus('تعذر الاتصال. لم يتم تأكيد حفظ الإجابة.')}finally{setBusy(false)}}
 return <main dir="rtl" lang="ar" className="min-h-screen bg-neutral-950 px-4 py-12 text-neutral-100"><div className="mx-auto max-w-3xl">
 <a href="/ar" className="text-sm text-emerald-400">مسفر العتيبي — الموقع الشخصي</a>
 <header className="my-8 border-b border-neutral-700 pb-8"><p dir="ltr" className="text-left tracking-widest text-emerald-400 text-xs">SAUDI DIGITAL MARKET OUTLOOK</p><h1 className="mt-4 text-3xl sm:text-5xl font-bold">مستقبل السوق الرقمي السعودي <span className="text-emerald-400">2029</span></h1><p className="mt-5 leading-8 text-neutral-300">دراسة استشرافية مستقلة لفهم أولويات الاستثمار التقني ونماذج التعاقد وتطور القدرات المؤسسية. تستهدف القيادات والمتخصصين في السوق السعودي. المدة المقدرة 5 دقائق.</p><p className="mt-3 text-sm text-neutral-400">هذه النسخة التجريبية مخصصة للمشاركين المدعوين. المشاركة طوعية. لا نطلب الاسم أو البريد أو اسم الجهة. ستُنشر النتائج بصورة مجمعة، ويرجى عدم تضمين بيانات شخصية أو سرية في الإجابات. قد تحتفظ البنية التحتية بسجلات تشغيلية وفق إعدادات الاستضافة. للتواصل بشأن الدراسة: Contact@mesfer.pro.</p></header>
 {done?<section role="status" className="rounded-xl border border-emerald-700 p-8"><h2 className="text-2xl font-bold">شكرًا لمشاركتك</h2><p className="mt-3">تم تأكيد حفظ إجابتك. ستساعد مشاركتك في فهم اتجاهات السوق.</p></section>:<form onSubmit={submit} className="space-y-5">
 <label className="block rounded-xl border border-neutral-700 p-5">رمز الدعوة التجريبية<input dir="ltr" autoComplete="off" required pattern="[a-fA-F0-9]{32}" maxLength={32} value={invite} onChange={e=>setInvite(e.target.value)} className="mt-3 w-full rounded-lg bg-neutral-800 p-3"/></label>
 <div aria-live="polite" className="text-sm text-neutral-400">تمت الإجابة عن {count} من {questions.length}<div className="mt-2 h-2 rounded-full bg-neutral-800"><div className="h-2 rounded-full bg-emerald-500" style={{width:(count/questions.length*100)+'%'}}/></div></div>
 {questions.map((q,i)=><fieldset key={q.id} className="rounded-xl border border-neutral-700 bg-neutral-900 p-5"><legend className="px-2 font-semibold text-lg">{i+1}. {q.label}</legend>{q.options?<div className="space-y-2">{q.options.map(o=>{const selected=q.max?(answers[q.id] as string[]|undefined)||[]:[];return <label key={o} className="flex items-center gap-3 rounded-lg p-2 hover:bg-neutral-800"><input type={q.max?'checkbox':'radio'} name={q.id} checked={q.max?selected.includes(o):answers[q.id]===o} required={!q.max} onChange={()=>{if(!q.max){setAnswers(a=>({...a,[q.id]:o}));return}const next=selected.includes(o)?selected.filter(x=>x!==o):unknown(o)?[o]:[...selected.filter(x=>!unknown(x)),o];if(next.length<=q.max!)setAnswers(a=>({...a,[q.id]:next}))}} className="accent-emerald-500"/><span>{o}</span></label>})}</div>:<textarea maxLength={1000} rows={4} value={(answers[q.id] as string)||''} onChange={e=>setAnswers(a=>({...a,[q.id]:e.target.value}))} className="w-full rounded-lg bg-neutral-800 p-3" aria-label={q.label}/>}</fieldset>)}
 <label className="flex items-start gap-3 text-sm"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)} className="mt-1 accent-emerald-500"/>أوافق طوعًا على استخدام إجاباتي في تحليل الدراسة ونشر النتائج بصورة مجمعة.</label>
 <button disabled={busy||!consent} className="w-full rounded-xl bg-emerald-600 p-4 font-bold disabled:opacity-50">{busy?'جارٍ التحقق من الحفظ...':'إرسال المشاركة'}</button>{status&&<p role="alert" className="text-amber-300">{status}</p>}
 </form>}
 </div></main>
}
