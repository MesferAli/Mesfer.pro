'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { questions, unknown, validate, version } from '@/lib/market-survey'

type Answers = Record<string, string | string[]>
type SurveyStatus = 'checking' | 'open' | 'closed' | 'offline'

function blankAnswers(): Answers {
  return Object.fromEntries(
    questions.map((question) => [question.id, question.max ? [] : '']),
  )
}

function isValidInvite(value: string) {
  return /^[a-f0-9]{32}$/i.test(value)
}

export default function MarketSurvey() {
  const [status, setStatus] = useState<SurveyStatus>('checking')
  const [answers, setAnswers] = useState<Answers>(blankAnswers)
  const [invite, setInvite] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    let active = true
    fetch('/api/research/digital-market-2029/status', { method: 'GET' })
      .then(async (response) => {
        if (!response.ok) throw new Error('status')
        const data: unknown = await response.json()
        if (!data || typeof data !== 'object' || !('open' in data) || typeof data.open !== 'boolean') {
          throw new Error('status')
        }
        if (active) setStatus(data.open ? 'open' : 'closed')
      })
      .catch(() => {
        if (active) setStatus('offline')
      })
    return () => {
      active = false
    }
  }, [])

  const answeredCount = useMemo(
    () =>
      questions.filter((question) => {
        const value = answers[question.id]
        return Array.isArray(value) ? value.length > 0 : value.trim().length > 0
      }).length,
    [answers],
  )

  function setSingle(questionId: string, value: string) {
    setAnswers((current) => ({ ...current, [questionId]: value }))
    setError('')
  }

  function toggleMultiple(questionId: string, value: string, max: number) {
    setAnswers((current) => {
      const selected = Array.isArray(current[questionId]) ? current[questionId] as string[] : []
      const hasValue = selected.includes(value)
      let next: string[]

      if (hasValue) {
        next = selected.filter((item) => item !== value)
      } else if (unknown(value)) {
        next = [value]
      } else {
        next = [...selected.filter((item) => !unknown(item)), value].slice(0, max)
      }
      return { ...current, [questionId]: next }
    })
    setError('')
  }

  async function submitSurvey(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (status !== 'open') {
      setError('الإرسال غير متاح الآن. يمكنك استكشاف الأسئلة والعودة لاحقًا.')
      return
    }
    if (!consent) {
      setError('يرجى قراءة الموافقة الطوعية وتحديدها قبل الإرسال.')
      return
    }
    if (!isValidInvite(invite.trim())) {
      setError('أدخل رمز الدعوة المكوّن من 32 حرفًا ورقمًا سداسيًا عشريًا.')
      return
    }

    const validatedAnswers = validate(answers)
    if (!validatedAnswers) {
      setError('أكمل الاختيارات المطلوبة وتحقق من حدود الاختيار الموضحة لكل سؤال.')
      return
    }

    setBusy(true)
    try {
      const response = await fetch('/api/research/digital-market-2029', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: validatedAnswers, consent, version, invite: invite.trim() }),
      })

      if (response.status === 201) {
        setSuccess(true)
        setAnswers(blankAnswers())
        setInvite('')
        setConsent(false)
        return
      }
      if (response.status === 503) {
        setStatus('closed')
        setError('الاستبيان مغلق أو غير متاح حاليًا. لم يتم تأكيد حفظ إجابتك.')
      } else if (response.status === 409) {
        setError('رمز الدعوة هذا مستخدم بالفعل.')
      } else if (response.status === 403) {
        setError('رمز الدعوة غير صالح. راجع الرمز وحاول مجددًا.')
      } else if (response.status === 429) {
        setError('تم بلوغ حد المحاولات. يرجى الانتظار قليلًا قبل المحاولة مجددًا.')
      } else if (response.status === 400) {
        setError('تعذر قبول الإجابات. راجع الحقول المطلوبة وحدود الاختيار.')
      } else {
        setError('حدث تعذر غير متوقع. لم يتم تأكيد حفظ إجابتك؛ حاول لاحقًا.')
      }
    } catch {
      setError('تعذر الاتصال بالخدمة. لم يتم تأكيد حفظ إجابتك؛ حاول لاحقًا.')
    } finally {
      setBusy(false)
    }
  }

  const statusMessage = {
    checking: 'جارٍ التحقق من حالة الاستبيان',
    open: 'الإرسال متاح حاليًا',
    closed: 'الاستبيان مغلق حاليًا',
    offline: 'تعذر التحقق من حالة الاستبيان',
  }[status]

  return (
    <main dir="rtl" lang="ar" className="min-h-[100dvh] bg-[#10191b] text-[#e8eeeb] selection:bg-[#87b7a8]/30">
      <style jsx>{`
        .survey-shell { --ink: #e8eeeb; --muted: #aab9b4; --line: #334442; --panel: #172324; --accent: #a8d0c2; }
        .survey-shell * { box-sizing: border-box; }
        .survey-shell :focus-visible { outline: 3px solid #b8dfd0; outline-offset: 3px; }
        .survey-choice { transition: border-color 180ms ease, background-color 180ms ease, transform 180ms ease; }
        .survey-choice:hover { border-color: #789f94; background-color: #20312f; }
        .survey-choice:active { transform: translateY(1px); }
        .survey-choice:has(input:checked) { border-color: #8cb7a8; background-color: #20332f; }
        .survey-choice input { accent-color: #a8d0c2; }
        @media (prefers-reduced-motion: reduce) {
          .survey-choice { transition: none; }
          .survey-choice:active { transform: none; }
        }
      `}</style>
      <div className="survey-shell mx-auto max-w-5xl px-4 pb-16 pt-5 sm:px-8 sm:pt-8">
        <header className="flex items-center justify-between border-b border-[#334442] pb-5">
          <a href="/ar" className="group inline-flex items-center gap-3 rounded-sm text-sm font-semibold tracking-wide text-[#e8eeeb] hover:text-[#b8dfd0]">
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center border border-[#58746d] text-[#b8dfd0] transition-colors group-hover:bg-[#20312f]">م</span>
            <span>مسفر العتيبي <span className="hidden text-[#82958f] sm:inline">/ Mesfer.pro</span></span>
          </a>
          <a href="/ar/insights" className="rounded-sm px-2 py-2 text-sm text-[#b6c5bf] transition-colors hover:text-[#b8dfd0]">
            الرؤى والتحليلات <span aria-hidden="true">←</span>
          </a>
        </header>

        {status !== 'open' && (
          <aside role="status" className="mt-5 border-r-2 border-[#b59a72] bg-[#29281f] px-4 py-4 text-sm leading-7 text-[#ddd3bf] sm:px-5">
            <strong className="block font-semibold text-[#ede2ca]">معاينة للمراجعة فقط — المشاركة مغلقة</strong>
            <span>يمكنك الاطلاع على الأسئلة، لكن لا تعبئها بغرض المشاركة الآن. الإرسال معطل، ولا تُحفظ اختياراتك أو تُرسل تلقائيًا. لن تُفتح المشاركة قبل اكتمال مراجعة الخصوصية والتخزين والحذف.</span>
          </aside>
        )}

        <section className="relative overflow-hidden border-b border-[#334442] pb-9 pt-10 sm:pb-12 sm:pt-16">
          <div aria-hidden="true" className="absolute left-0 top-8 hidden h-36 w-36 rounded-full border border-[#2b3e3b] sm:block" />
          <p className="mb-4 text-xs font-semibold tracking-[0.18em] text-[#a8d0c2]">استطلاع مستقل · المملكة العربية السعودية</p>
          <h1 className="max-w-3xl text-3xl font-semibold leading-[1.55] text-[#edf2ef] sm:text-5xl sm:leading-[1.45]">
            ملامح السوق الرقمي السعودي <span className="text-[#a8d0c2]">2029</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#b4c1bc] sm:text-lg">
            قراءة مهنية مستقلة لتوقعات القيادات والممارسين حول الاستثمار والتقنية والتحولات القادمة. إجابتك اختيارية، وتساعد في بناء صورة مجمّعة للسوق.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#aab9b4]">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${status === 'open' ? 'bg-[#a8d0c2]' : 'bg-[#9b8060]'}`} />
              <span aria-live="polite">{statusMessage}</span>
            </span>
            <span>{questions.length} سؤالًا · الإجابات الاختيارية موضحة</span>
          </div>
        </section>

        <section aria-labelledby="privacy-heading" className="my-7 border border-[#3a514c] bg-[#172324]">
          <details className="group">
            <summary id="privacy-heading" className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-sm font-semibold text-[#dce8e2] sm:px-6 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-3">
                <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center border border-[#54746a] text-[#a8d0c2]">i</span>
                الخصوصية والموافقة — اقرأ قبل المشاركة
              </span>
              <span aria-hidden="true" className="text-lg text-[#a8d0c2] transition-transform group-open:rotate-180">⌄</span>
            </summary>
            <div className="border-t border-[#334442] px-4 py-5 text-sm leading-7 text-[#b8c5bf] sm:px-6">
              <ul className="list-disc space-y-2 pr-5 marker:text-[#a8d0c2]">
                <li>المشاركة طوعية؛ يمكنك التوقف في أي وقت قبل الإرسال، ولن تُحفظ إجاباتك قبل تقديمها.</li>
                <li>لا يطلب نموذج الإجابة اسمًا أو بريدًا إلكترونيًا أو جهة عمل أو عنوان IP ضمن الرد. لا تكتب في النص الحر أي معلومات تعرّف بك، أو معلومات سرية أو خاصة بجهة عملك.</li>
                <li>بعد الإرسال، تكون الإجابة مجهولة ولا يمكن تحديد ردّك الفردي أو استرجاعه لك.</li>
                <li>التخزين المجهز للمعاينة: PostgreSQL خاصة داخل Replit. لم نتمكن من التحقق من المنطقة الجغرافية الفعلية للتخزين، ولم تُتحقق قاعدة الإنتاج بعد؛ لا ندّعي استضافة البيانات داخل المملكة أو اعتماد نقلها خارجها. بيئة الإنتاج منفصلة عن التطوير والاختبارات. يظل الجمع مغلقًا إلى التحقق والمراجعة.</li>
                <li>السياسة المقررة: تُعزل إجابات التجربة وتُتلف فور انتهاء تقييمها، وبحد أقصى 30 يومًا من تهيئة دفعتها. تُحذف الإجابات النهائية بعد 90 يومًا من نشر التقرير. آلية الحذف قابلة للتشغيل بأمر خاص أو طلب صيانة مصرح، ويعمل التنظيف عند استقبال الردود والتصدير، لكن لم تُفعّل جدولة موثوقة تعمل أثناء خمول الموقع؛ لا ندّعي حذفًا آليًا مضمونًا. يظل الجمع مغلقًا حتى التفعيل والتحقق. تاريخ نشر التقرير لم يُحدد، والجمع النهائي معطل.</li>
                <li>قد تكون لسجلات التشغيل والنسخ الاحتياطية لدى الاستضافة مدد احتفاظ منفصلة. الوصول إلى البيانات للباحث فقط، وتُحجب النتائج المجمعة لأي مجموعة يقل عددها عن 5.</li>
                <li>للاستفسار: <a className="text-[#b8dfd0] underline decoration-[#54746a] underline-offset-4 hover:text-[#e1f0e9]" href="mailto:Contact@mesfer.pro">Contact@mesfer.pro</a>. لم يُؤكد بعد وصول البريد، لذا لا يُعد قناة تواصل مؤكدة قبل الإطلاق.</li>
              </ul>
            </div>
          </details>
        </section>

        {status !== 'open' && (
          <aside role="status" className="mb-7 border-r-2 border-[#b59a72] bg-[#29281f] px-4 py-4 text-sm leading-7 text-[#ddd3bf] sm:px-5">
            <strong className="block font-semibold text-[#ede2ca]">
              {status === 'checking' ? 'معاينة الاستبيان' : status === 'offline' ? 'الخدمة غير متاحة للتحقق' : 'المشاركة مغلقة'}
            </strong>
            <span>
              {status === 'checking'
                ? 'يمكنك تصفح الأسئلة الآن؛ لن يتاح الإرسال حتى يؤكد الخادم فتح الاستبيان.'
                : status === 'offline'
                  ? 'لم نتمكن من التحقق من حالة الاستبيان. الإرسال متوقف مؤقتًا، ولم تُرسل أي إجابة.'
                  : 'الاستبيان مغلق حاليًا. يمكنك استكشاف الأسئلة، لكن زر الإرسال سيبقى معطلًا.'}
            </span>
          </aside>
        )}

        {success ? (
          <section role="status" className="my-10 border border-[#58776d] bg-[#1b2d29] px-5 py-8 sm:px-8">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#a8d0c2]">تم الاستلام</p>
            <h2 className="mt-3 text-2xl font-semibold text-[#edf2ef]">شكرًا لمساهمتك.</h2>
            <p className="mt-3 max-w-xl leading-7 text-[#b8c5bf]">
              تم تأكيد استلام الإجابة. تذكير: لا يمكن تحديد الإجابة المجهولة أو استرجاعها بعد الإرسال.
            </p>
            <a href="/ar/insights" className="mt-6 inline-flex rounded-sm border border-[#68877d] px-4 py-3 text-sm font-medium text-[#dce8e2] transition-colors hover:bg-[#263b36]">
              إلى الرؤى والتحليلات <span aria-hidden="true" className="mr-2">←</span>
            </a>
          </section>
        ) : (
          <form onSubmit={submitSurvey} noValidate>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-[#edf2ef]">أسئلة الاستطلاع</h2>
                <p className="mt-1 text-sm text-[#94a69f]">اختر ما ينطبق من واقع خبرتك المهنية.</p>
              </div>
              <span className="shrink-0 text-xs tabular-nums text-[#94a69f]">{answeredCount} / {questions.length}</span>
            </div>

            <div className="space-y-4">
              {questions.map((question, index) => {
                const selected = answers[question.id]
                const checkedOptions = Array.isArray(selected) ? selected : []
                return (
                  <fieldset key={question.id} className="border border-[#334442] bg-[#172324] px-4 py-5 sm:px-6 sm:py-6">
                    <legend className="sr-only">{question.label}</legend>
                    <div className="mb-4 flex items-start gap-3">
                      <span aria-hidden="true" className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center border border-[#45635b] font-mono text-xs text-[#a8d0c2]">{String(index + 1).padStart(2, '0')}</span>
                      <div>
                        <h3 className="text-base font-medium leading-7 text-[#e8eeeb]">{question.label}</h3>
                        <p className="mt-1 text-xs text-[#91a39c]">
                          {question.optional ? 'اختياري' : question.max ? `اختر حتى ${question.max}` : 'اختر إجابة واحدة'}
                        </p>
                      </div>
                    </div>

                    {question.options ? (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {question.options.map((option) => {
                          const multiple = Boolean(question.max)
                          const checked = multiple ? checkedOptions.includes(option) : selected === option
                          const atLimit = multiple && checkedOptions.length >= (question.max ?? 0) && !checked && !unknown(option)
                          return (
                            <label key={option} className={`survey-choice flex min-h-12 cursor-pointer items-center gap-3 border border-[#334442] px-3 py-3 text-sm leading-6 text-[#c5d0cb] ${atLimit ? 'cursor-not-allowed opacity-55' : ''}`}>
                              <input
                                type={multiple ? 'checkbox' : 'radio'}
                                name={`survey-${question.id}`}
                                value={option}
                                checked={checked}
                                disabled={Boolean(atLimit)}
                                onChange={() => multiple
                                  ? toggleMultiple(question.id, option, question.max ?? 1)
                                  : setSingle(question.id, option)}
                                className="h-4 w-4 shrink-0"
                              />
                              <span>{option}</span>
                            </label>
                          )
                        })}
                      </div>
                    ) : (
                      <textarea
                        id={`survey-${question.id}`}
                        aria-label={question.label}
                        name={`survey-${question.id}`}
                        value={typeof selected === 'string' ? selected : ''}
                        maxLength={1000}
                        rows={4}
                        onChange={(event) => setSingle(question.id, event.target.value)}
                        placeholder="شارك الإشارة أو التحول الذي تراه، دون أسماء أو معلومات سرية."
                        className="w-full resize-y border border-[#40524e] bg-[#10191b] px-4 py-3 text-sm leading-7 text-[#e8eeeb] placeholder:text-[#7e918a]"
                      />
                    )}
                  </fieldset>
                )
              })}
            </div>

            <section className="mt-6 border border-[#334442] bg-[#172324] p-4 sm:p-6" aria-labelledby="submission-heading">
              <h2 id="submission-heading" className="text-lg font-semibold text-[#e8eeeb]">الإرسال</h2>
              <label htmlFor="survey-invite" className="mt-5 block text-sm font-medium text-[#d5dfda]">رمز الدعوة</label>
              <input
                id="survey-invite"
                name="invite"
                aria-required="true"
                type="password"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                inputMode="text"
                maxLength={32}
                value={invite}
                onChange={(event) => {
                  setInvite(event.target.value)
                  setError('')
                }}
                placeholder="32 خانة سداسية عشرية"
                aria-describedby="invite-help"
                className="mt-2 min-h-12 w-full border border-[#40524e] bg-[#10191b] px-4 py-3 font-mono text-left tracking-[0.14em] text-[#e8eeeb] placeholder:font-sans placeholder:tracking-normal placeholder:text-[#7e918a] sm:max-w-md"
                dir="ltr"
              />
              <p id="invite-help" className="mt-2 text-xs leading-6 text-[#91a39c]">الرمز مطلوب للمشاركة. لا يُحفظ في عنوان الصفحة أو على هذا الجهاز.</p>

              <label className="mt-6 flex cursor-pointer items-start gap-3 border-t border-[#334442] pt-5 text-sm leading-7 text-[#bdc9c3]">
                <input
                  type="checkbox"
                  aria-required="true"
                  checked={consent}
                  onChange={(event) => {
                    setConsent(event.target.checked)
                    setError('')
                  }}
                  className="mt-1.5 h-4 w-4 shrink-0"
                />
                <span>
                  أوافق طوعًا على إرسال إجاباتي لهذا الاستطلاع بعد قراءة إشعار الخصوصية. أعلم أنه يمكنني التوقف قبل الإرسال، وأنه لا يمكن استرجاع رد مجهول بعد الإرسال.
                </span>
              </label>

              {error && (
                <p role="alert" className="mt-5 border-r-2 border-[#d2a18e] bg-[#342622] px-4 py-3 text-sm leading-6 text-[#f0d0c4]">
                  {error}
                </p>
              )}

              <div className="mt-6 flex flex-col gap-4 border-t border-[#334442] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-6 text-[#91a39c]">لن تُرسل إجاباتك إلا عند الضغط على زر الإرسال.</p>
                <button
                  type="submit"
                  disabled={status !== 'open' || busy}
                  className="inline-flex min-h-12 items-center justify-center gap-2 border border-[#92b9aa] bg-[#a8d0c2] px-6 py-3 text-sm font-semibold text-[#14211e] transition-colors hover:bg-[#c1e0d5] disabled:cursor-not-allowed disabled:border-[#465652] disabled:bg-[#35423f] disabled:text-[#9eaaa5]"
                >
                  {busy ? 'جارٍ الإرسال…' : 'إرسال الإجابات'}
                  {!busy && <span aria-hidden="true">←</span>}
                </button>
              </div>
            </section>
          </form>
        )}

        <footer className="mt-12 flex flex-col gap-3 border-t border-[#334442] pt-5 text-xs leading-6 text-[#82958e] sm:flex-row sm:items-center sm:justify-between">
          <span>مسفر العتيبي · دراسة مستقلة للسوق الرقمي السعودي</span>
          <a href="/ar" className="w-fit text-[#a8c4b9] underline decoration-[#45635b] underline-offset-4 hover:text-[#dce8e2]">العودة إلى Mesfer.pro</a>
        </footer>
      </div>
    </main>
  )
}
