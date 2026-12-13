(function () {
  'use strict';
  const C = window.HNCalc, K = C.K;
  const PRE = ['عبد', 'ابو', 'أبو', 'ام', 'أم', 'ابن', 'إبن', 'بنت'];
  const DAYMS = 86400000, HOURMS = 3600000, GOAL = 15, MAX_DAY = 1, MAX_WEEK = 5, QUIET_HOURS = 8;

  const S = {
    ar: {
      hello: 'مرحباً', helloFree: 'أهلاً بك',
      lineStart: 'يوم جديد وفرصة جديدة. ابدأ بخطوة صغيرة!',
      lineLeft: n => 'باقٍ ' + n + ' أسئلة على هدف اليوم',
      lineDone: 'أحسنت! أنهيت هدف اليوم',
      streakNone: 'ابدأ سلسلتك اليوم',
      best: n => 'أفضل سلسلة ' + n,
      rest: 'يوم راحة احتياطي',
      goal: 'هدف اليوم',
      ctaStart: 'ابدأ الآن',
      ctaReview: 'حان وقت المراجعة',
      ctaResume: 'تابع من حيث توقفت',
      begin: 'ابدأ', resume: 'تابع',
      reviewTitle: 'مراجعة سريعة',
      reviewGo: n => n + ' أسئلة',
      reasons: { weak: 'تحتاج دعماً', repeat: 'أخطاء تكررت', time: 'مضى وقت', data: 'جرّب المزيد' },
      more: 'عرض التفاصيل', less: 'عرض مختصر',
      week: 'آخر 7 أيام',
      statAnswers: 'سؤالاً أُجيب', statLectures: 'محاضرات', statNew: 'أسئلة جديدة',
      subjects: 'موادك',
      covLabel: 'التغطية', retLabel: 'الاحتفاظ',
      weakParts: 'أجزاء تستحق وقتاً أطول',
      improveLine: (n, b, a) => 'تحسّنت من ' + b + '% إلى ' + a + '% على ' + n + ' سؤالاً أعدت حلّها',
      levels: { mastered: 'متقن', good: 'جيد', support: 'فرصة للتحسّن', few: 'جديد' },
      empty: 'اختر محاضرة وابدأ. ستظهر هنا صورتك الحقيقية بعد أول أسئلة.',
      none: 'أحسنت! لا شيء بانتظارك الآن.',
      nav: { home: 'الرئيسية', library: 'المكتبة' },
      libTitle: 'المكتبة',
      account: 'توسيع المكتبة',
      remTitle: 'تذكيرات المذاكرة',
      remOn: 'مفعّلة', remOff: 'موقوفة',
      remBed: h => 'وقت النوم: ' + hourLabel(h, 'ar'),
      remChange: 'تغيير وقت النوم',
      remHabit: 'هذا وقت مذاكرتك المعتاد! خطوة صغيرة تكفي.',
      remLapsed: 'اشتقنا لك! دقائق قليلة اليوم تحفظ ما تعلمته.',
      remLater: 'لاحقاً',
      sleepTitle: 'متى تنام عادةً؟',
      sleepSub: 'حتى لا نذكّرك في وقت راحتك.',
      sleepOpts: ['قبل 10 مساءً', 'بين 10 و12 ليلاً', 'بين 12 و2 فجراً', 'بعد 2 فجراً'],
      sleepNo: 'لا أريد تذكيرات',
      subjLectures: (o, t, final) => final ? o + ' من ' + t + ' محاضرة' : o + ' من ' + t + ' محاضرة حتى الآن',
      chips: { fresh: 'جديدة', notOpened: 'لم تُفتح', complete: 'مكتملة', progress: 'قيد الدراسة', review: 'تحتاج مراجعة' },
      downloaded: 'تم التحميل', temp: 'مؤقتة', pin: 'تثبيت', download: 'تنزيل', del: 'حذف', confirm: 'تأكيد الحذف',
      opening: 'جارٍ الفتح…', working: 'لحظة…',
      toastOffline: 'هذه المحاضرة غير محمّلة وتحتاج إنترنت',
      toastError: 'تعذّر فتح المحاضرة. حاول مرة أخرى',
      toastRelogin: 'انتهت جلستك. سجّل الدخول من جديد',
      toastDl: 'تعذّر التنزيل. حاول مرة أخرى',
      toastFolder: 'مجلد التخزين غير موجود. اختر مجلداً جديداً',
      toastBuild: 'نسخة التطبيق',
      toastStorage: 'تعذّر الوصول إلى تخزين الهاتف. قد تكون المساحة ممتلئة',
      toastRedl: 'جاري إعادة تحميل محاضراتك المحمّلة',
      toastRedlDone: 'اكتملت إعادة تحميل محاضراتك',
      toastRestored: 'تمت استعادة تقدّمك من النسخة الاحتياطية',
      toastBackupOther: 'النسخة الاحتياطية في هذا المجلد تخص حساباً آخر',
      toastBackupBad: 'النسخة الاحتياطية في هذا المجلد تالفة ولا يمكن استعادتها',
      toastRecFull: 'سجل هذه المحاضرة امتلأ ولن يُحفظ المزيد من تقدّمك فيها',
      toastNotifyNo: 'لم نتمكن من تفعيل الإشعارات على هذا الجهاز. ستظهر التذكيرات داخل التطبيق فقط',
      remNote: 'تظهر التذكيرات داخل التطبيق، وعلى أندرويد قد تصلك أيضاً كإشعار',
      learnedTitle: 'أحسنت اليوم!',
      learnedUp: n => 'تحسّن مستواك في ' + n + ' سؤالاً',
      learnedWeak: n => n + ' أسئلة تستحق مراجعة قريبة',
      learnedNone: 'جلسة هادئة. استمر وسيظهر التقدم مع الوقت.',
      ok: 'تمام',
      dayWord: n => (n === 1 ? 'يوم' : n === 2 ? 'يومان' : n <= 10 ? 'أيام' : 'يوماً')
    },
    en: {
      hello: 'Hello', helloFree: 'Welcome',
      lineStart: 'A new day, a new chance. Start with one small step!',
      lineLeft: n => n + ' questions left for today’s goal',
      lineDone: 'Great job! Today’s goal is done',
      streakNone: 'Start your streak today',
      best: n => 'Best streak ' + n,
      rest: 'Spare rest day',
      goal: 'Daily goal',
      ctaStart: 'Start now',
      ctaReview: 'Time to review',
      ctaResume: 'Continue where you stopped',
      begin: 'Start', resume: 'Continue',
      reviewTitle: 'Quick review',
      reviewGo: n => n + ' questions',
      reasons: { weak: 'Needs support', repeat: 'Repeated mistakes', time: 'Time has passed', data: 'Try more' },
      more: 'Show details', less: 'Show less',
      week: 'Last 7 days',
      statAnswers: 'answered', statLectures: 'lectures', statNew: 'new questions',
      subjects: 'Your subjects',
      covLabel: 'Coverage', retLabel: 'Retention',
      weakParts: 'Parts that deserve more time',
      improveLine: (n, b, a) => 'You improved from ' + b + '% to ' + a + '% on ' + n + ' retried questions',
      levels: { mastered: 'Mastered', good: 'Good', support: 'Room to grow', few: 'New' },
      empty: 'Pick a lecture and start. Your real picture appears here after the first questions.',
      none: 'Great! Nothing is waiting for you now.',
      nav: { home: 'Home', library: 'Library' },
      libTitle: 'Library',
      account: 'Expand library',
      remTitle: 'Study reminders',
      remOn: 'On', remOff: 'Off',
      remBed: h => 'Bedtime: ' + hourLabel(h, 'en'),
      remChange: 'Change bedtime',
      remHabit: 'This is your usual study time! One small step is enough.',
      remLapsed: 'We miss you! A few minutes today keep what you learned.',
      remLater: 'Later',
      sleepTitle: 'When do you usually sleep?',
      sleepSub: 'So we never remind you during your rest.',
      sleepOpts: ['Before 10 pm', 'Between 10 pm and 12 am', 'Between 12 and 2 am', 'After 2 am'],
      sleepNo: 'No reminders',
      subjLectures: (o, t, final) => final ? o + ' of ' + t + ' lectures' : o + ' of ' + t + ' lectures so far',
      chips: { fresh: 'New', notOpened: 'Not opened', complete: 'Complete', progress: 'In progress', review: 'Needs review' },
      downloaded: 'Downloaded', temp: 'Temporary', pin: 'Keep', download: 'Download', del: 'Delete', confirm: 'Confirm delete',
      opening: 'Opening…', working: 'One moment…',
      toastOffline: 'This lecture is not downloaded and needs internet',
      toastError: 'Could not open the lecture. Try again',
      toastRelogin: 'Your session ended. Please sign in again',
      toastDl: 'Download failed. Try again',
      toastFolder: 'Storage folder not found. Choose a new folder',
      toastBuild: 'App version',
      toastStorage: 'Could not use this device storage. It may be full',
      toastRedl: 'Re-downloading your downloaded lectures',
      toastRedlDone: 'Your lectures were downloaded again',
      toastRestored: 'Your progress was restored from the backup',
      toastBackupOther: 'The backup in this folder belongs to another account',
      toastBackupBad: 'The backup in this folder is damaged and cannot be restored',
      toastRecFull: 'This lecture’s record is full and more of your progress will not be saved',
      toastNotifyNo: 'Notifications could not be enabled on this device. Reminders will show inside the app only',
      remNote: 'Reminders show inside the app, and on Android you may also get a notification',
      learnedTitle: 'Great work today!',
      learnedUp: n => 'Your level improved on ' + n + ' questions',
      learnedWeak: n => n + ' questions deserve a review soon',
      learnedNone: 'A quiet session. Keep going and progress will show.',
      ok: 'Got it',
      dayWord: n => (n === 1 ? 'day' : 'days')
    }
  };

  const IC = {
    flame: '<svg viewBox="0 0 48 48"><path d="M24 3c2 8 13 12 13 25a13 13 0 0 1-26 0c0-5 3-9 5-12 1 3 3 5 5 5 0-6-1-11 3-18z" fill="#FF9F1C"/><path d="M24 22c1 5 6 7 6 13a6 6 0 0 1-12 0c0-4 4-6 6-13z" fill="#FFE066"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>',
    lib: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M9 8h6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6l-1 6 3 3v2H7v-2l3-3zM12 14v7"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8z" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    mascot: '<svg viewBox="0 0 64 72"><rect x="8" y="6" width="48" height="58" rx="10" fill="var(--pm)" stroke="var(--pl)" stroke-width="3"/><rect x="8" y="6" width="10" height="58" rx="5" fill="var(--pl)"/><rect x="22" y="56" width="30" height="5" rx="2.5" fill="#fff"/><circle cx="31" cy="28" r="3.6" fill="#12212b"/><circle cx="47" cy="28" r="3.6" fill="#12212b"/><circle cx="32" cy="26.8" r="1.2" fill="#fff"/><circle cx="48" cy="26.8" r="1.2" fill="#fff"/><path d="M33 38q7 7 14 0" stroke="#12212b" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="26" cy="37" rx="3.2" ry="2.1" fill="#ff9aa2" opacity=".75"/><ellipse cx="52" cy="37" rx="3.2" ry="2.1" fill="#ff9aa2" opacity=".75"/></svg>'
  };

  let API = null, root = null, nav = null, sheet = null, toastEl = null;
  let view = 'home', open = false, DATA = null, loading = false, expanded = false, autoDone = false, learnedBusy = false;
  let allowed = false, want = false, guard = false, viaNav = false, parked = false, ghosts = 0, ignoreN = 0, ignoreT = 0;
  const base = {};
  let ledger = { c: {} }, ledgerT = 0;

  const L = () => (API ? API.lang() : 'ar');
  const T = () => S[L()];
  const h = (tag, a, ...kids) => {
    const e = document.createElement(tag);
    if (a) Object.keys(a).forEach(k => {
      if (k === 'class') e.className = a[k];
      else if (k === 'text') e.textContent = a[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]);
      else if (a[k] !== undefined && a[k] !== null && a[k] !== false) e.setAttribute(k, a[k]);
    });
    kids.flat().forEach(c => { if (c === null || c === undefined || c === false) return; e.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return e;
  };
  const ico = (k, cls) => {
    const d = document.createElement('div');
    d.innerHTML = IC[k];
    const s = d.firstChild;
    s.setAttribute('aria-hidden', 'true');
    if (cls) s.setAttribute('class', cls);
    return s;
  };
  const hourLabel = (hr, lang) => {
    const h12 = hr % 12 === 0 ? 12 : hr % 12;
    return lang === 'ar' ? h12 + (hr < 12 ? ' ص' : ' م') : h12 + (hr < 12 ? ' am' : ' pm');
  };
  const BED_CHOICES = [21, 23, 1, 3];
  const yieldUi = () => new Promise(r => setTimeout(r, 0));
  const pct = x => Math.round(x * 100);

  const CSS = `
#dash{--g:#46B964;--gd:#2F8E49;--ink2:#3b5563;position:fixed;inset:0;z-index:12;background:#EEF5F8;color:var(--ink);overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 120px)}
#dash h1,#dash h2,#dash h3,#dash p{margin:0}
#dash .wrap{max-width:560px;margin:0 auto;padding:0 14px;display:flex;flex-direction:column;gap:16px}
#dash .hero{position:relative;background:linear-gradient(150deg,#043f58 0%,var(--deep) 45%,var(--royal) 100%);color:#fff;border-radius:0 0 34px 34px;padding:calc(env(safe-area-inset-top,0px) + 16px) 18px 64px;overflow:hidden}
#dash .hero::before,#dash .hero::after{content:"";position:absolute;border-radius:50%;background:rgba(255,255,255,.08)}
#dash .hero::before{width:220px;height:220px;inset-block-start:-90px;inset-inline-end:-60px}
#dash .hero::after{width:130px;height:130px;inset-block-end:-50px;inset-inline-start:-30px}
#dash .heroin{position:relative;z-index:1;max-width:560px;margin:0 auto}
#dash .pills{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
#dash .pill{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.16);border-radius:99px;padding:5px 14px 5px 10px;font-weight:800;font-size:1.05rem}
#dash .pill svg{width:26px;height:26px}
#dash .pill.rest{font-size:.8rem;font-weight:700;padding:4px 10px}
#dash .greet{display:flex;align-items:center;gap:14px}
#dash .mascot{width:76px;height:84px;flex:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.25))}
#dash .hello{font-size:clamp(1.8rem,1.4rem + 2.4vw,2.4rem);font-weight:800;line-height:1.15;overflow-wrap:anywhere}
#dash .sub{margin-top:6px;opacity:.92;font-size:1rem;line-height:1.5}
#dash .lift{margin-top:-44px;position:relative;z-index:2}
#dash .card{background:#fff;border-radius:24px;padding:16px;box-shadow:0 4px 0 #d8e6ec,0 8px 22px rgba(6,90,126,.08)}
#dash .ctahead{display:flex;align-items:center;gap:8px;color:var(--ink2);font-weight:800;font-size:.95rem}
#dash .ctahead svg{width:18px;height:18px;color:var(--pm)}
#dash .ctaname{font-size:1.35rem;font-weight:800;color:var(--deep);margin:6px 0 2px;overflow-wrap:anywhere}
#dash .ctasub{color:var(--ink2);font-size:.95rem;margin-bottom:14px}
#dash .btn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:54px;width:100%;border:0;border-radius:16px;background:var(--g);color:#fff;font:inherit;font-weight:800;font-size:1.1rem;letter-spacing:.2px;box-shadow:0 5px 0 var(--gd);transition:transform .08s,box-shadow .08s}
#dash .btn:active{transform:translateY(4px);box-shadow:0 1px 0 var(--gd)}
#dash .btn svg{width:22px;height:22px}
#dash .btn.sm{min-height:44px;width:auto;padding:0 18px;border-radius:14px;font-size:1rem;box-shadow:0 4px 0 var(--gd)}
#dash .btn.blue{background:var(--royal);box-shadow:0 5px 0 var(--deep)}
#dash .btn.blue.sm{box-shadow:0 4px 0 var(--deep)}
#dash .btn[disabled]{opacity:.6;pointer-events:none}
#dash .goal{display:flex;align-items:center;gap:12px}
#dash .gbar{height:18px;border-radius:99px;background:#e3edf2;overflow:hidden}
#dash .gbar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ffd35a,#ffa91f);min-width:18px;transition:width .6s}
#dash .gnum{font-weight:800;color:var(--deep);min-width:3.2em;text-align:end}
#dash .sec{font-size:1.15rem;font-weight:800;color:var(--deep);margin-bottom:10px}
#dash .strip{display:flex;justify-content:space-between;gap:6px}
#dash .dayc{flex:1;text-align:center;font-size:.72rem;color:var(--ink2);font-weight:700}
#dash .dayc i{display:flex;align-items:center;justify-content:center;width:100%;max-width:40px;aspect-ratio:1;margin:0 auto 4px;border-radius:50%;background:#e3edf2;color:#fff}
#dash .dayc.on i{background:var(--g)}
#dash .dayc.today i{box-shadow:0 0 0 3px #fff,0 0 0 6px var(--pm)}
#dash .dayc svg{width:60%;height:60%}
#dash .hscroll{display:flex;gap:12px;overflow-x:auto;padding:2px 2px 10px;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch}
#dash .rcard{flex:none;width:210px;scroll-snap-align:start;background:#fff;border-radius:20px;padding:14px;box-shadow:0 4px 0 #d8e6ec,0 6px 16px rgba(6,90,126,.07);display:flex;flex-direction:column;gap:10px}
#dash .rname{font-weight:800;color:var(--deep);overflow-wrap:anywhere;min-height:2.7em}
#dash .chip{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;padding:3px 11px;border-radius:99px;font-size:.78rem;font-weight:800;background:#e8f1f5;color:var(--deep)}
#dash .chip.warn{background:#ffefc9;color:#8a5a00}
#dash .chip.ok{background:#d9f3df;color:#1d7a3a}
#dash .chip.mute{background:#eceff1;color:#56646c}
#dash .more{display:flex;align-items:center;justify-content:center;gap:6px;min-height:50px;border:0;background:none;color:var(--deep);font:inherit;font-weight:800;font-size:1rem}
#dash .more svg{width:20px;height:20px;transition:transform .2s}
#dash .more.up svg{transform:rotate(180deg)}
#dash .tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
#dash .tile{background:#fff;border-radius:20px;padding:14px 6px;text-align:center;box-shadow:0 4px 0 #d8e6ec}
#dash .tile b{display:block;font-size:1.7rem;color:var(--deep);line-height:1.1}
#dash .tile span{font-size:.8rem;color:var(--ink2);font-weight:700}
#dash .subj{display:flex;align-items:center;gap:14px;padding:10px 0;border-top:2px solid #eef3f6}
#dash .subj:first-of-type{border-top:0}
#dash .ring{position:relative;width:64px;height:64px;flex:none}
#dash .ring svg{width:64px;height:64px;transform:rotate(-90deg)}
#dash .ring b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:.9rem;color:var(--deep)}
#dash .grow{flex:1;min-width:0}
#dash .nm{font-weight:800;color:var(--deep);overflow-wrap:anywhere}
#dash .mini{color:var(--ink2);font-size:.85rem}
#dash .tiny{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}
#dash .part{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:2px solid #eef3f6}
#dash .part:first-of-type{border-top:0}
#dash .ltitle{font-size:1.8rem;font-weight:800;color:var(--deep);padding:calc(env(safe-area-inset-top,0px) + 20px) 18px 10px;max-width:560px;margin:0 auto}
#dash details.sc{background:#fff;border-radius:24px;box-shadow:0 4px 0 #d8e6ec,0 8px 22px rgba(6,90,126,.07);padding:6px 14px}
#dash details.sc>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:12px;min-height:76px}
#dash details.sc>summary::-webkit-details-marker{display:none}
#dash .badge{width:52px;height:52px;border-radius:16px;background:var(--pm);color:var(--pi);display:flex;align-items:center;justify-content:center;font-size:1.4rem;font-weight:800;flex:none;box-shadow:0 4px 0 var(--pl)}
#dash .lec{padding:12px 0;border-top:2px solid #eef3f6;display:flex;flex-direction:column;gap:10px}
#dash .lrow{display:flex;align-items:center;gap:10px}
#dash .dot{width:38px;height:38px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;background:#e3edf2;color:#fff}
#dash .dot.complete{background:var(--g)}
#dash .dot.progress{background:var(--royal)}
#dash .dot.review{background:#ffa91f}
#dash .dot.fresh{background:var(--pm);color:var(--pi)}
#dash .dot svg{width:20px;height:20px}
#dash .acts{display:flex;align-items:center;justify-content:space-between;gap:10px}
#dash .state{display:flex;align-items:center;gap:8px;font-weight:800;font-size:.92rem}
#dash .state.ok{color:#1d7a3a}
#dash .state.ok svg{width:20px;height:20px}
#dash .ibtn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:0 12px;border:2px solid #d3e2e9;border-radius:12px;background:#fff;color:var(--deep);font:inherit;font-weight:800;font-size:.88rem}
#dash .ibtn svg{width:18px;height:18px}
#dash .ibtn.danger{color:#b3261e}
#dash .ibtn[disabled]{opacity:.6;pointer-events:none}
#dash .remind{display:flex;gap:12px;align-items:center;background:linear-gradient(135deg,#fff7e0,#fff)}
#dash .remind .mascot{width:58px;height:64px;flex:none;filter:none}
#dash .ibtn.ok{background:#d9f3df;border-color:#9fdcb0;color:#1d7a3a}
#dash .acct{align-self:center;border:0;background:none;color:var(--ink2);font:inherit;font-weight:700;text-decoration:underline;min-height:44px}
#nav{position:fixed;z-index:18;inset-inline:14px;inset-block-end:calc(env(safe-area-inset-bottom,0px) + 14px);min-height:58px;display:flex;align-items:center;justify-content:center;gap:10px;border:0;border-radius:18px;background:var(--deep);color:#fff;font:inherit;font-weight:800;font-size:1.15rem;box-shadow:0 5px 0 #043f58,0 10px 24px rgba(6,90,126,.3);max-width:560px;margin-inline:auto}
#nav:active{transform:translateY(4px);box-shadow:0 1px 0 #043f58}
#nav svg{width:26px;height:26px}
#sheetBg{position:fixed;inset:0;z-index:36;background:rgba(10,25,32,.5);display:flex;align-items:flex-end;justify-content:center}
#sheetBg .sh{width:100%;max-width:560px;background:#fff;color:var(--ink);border-radius:28px 28px 0 0;padding:22px 18px calc(env(safe-area-inset-bottom,0px) + 20px);display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
#sheetBg .mascot{width:84px;height:92px}
#sheetBg .mascot svg{width:100%;height:100%}
#sheetBg h3{margin:0;font-size:1.4rem;color:var(--deep)}
#sheetBg p{margin:0;font-size:1.05rem;line-height:1.7}
#sheetBg .btn{margin-top:6px;display:flex;align-items:center;justify-content:center;min-height:54px;width:100%;border:0;border-radius:16px;background:#46B964;color:#fff;font:inherit;font-weight:800;font-size:1.1rem;box-shadow:0 5px 0 #2F8E49}
#sheetBg .btn.blue{background:#297EBB;box-shadow:0 5px 0 #065A7E}
#sheetBg .btn.ghost{background:#fff;color:#065A7E;border:2px solid #d3e2e9;box-shadow:0 4px 0 #d3e2e9}
#toast{position:fixed;z-index:38;left:50%;transform:translateX(-50%);inset-block-end:calc(env(safe-area-inset-bottom,0px) + 94px);background:#12212b;color:#fff;padding:11px 18px;border-radius:14px;max-width:88vw;text-align:center;font-weight:700}
@media (prefers-reduced-motion:no-preference){
#dash .mascot{animation:bob 3s ease-in-out infinite}
#dash .pill svg{animation:flick 1.8s ease-in-out infinite;transform-origin:50% 90%}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes flick{0%,100%{transform:scale(1) rotate(-2deg)}50%{transform:scale(1.08,1.12) rotate(2deg)}}
}
`;

  const ensureDom = () => {
    if (root) return;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    root = h('div', { id: 'dash', hidden: '' });
    nav = h('button', { id: 'nav', type: 'button', hidden: '', onclick: () => { if (!open) { viaNav = true; show('home'); } else show(view === 'home' ? 'library' : 'home'); } });
    document.body.append(root, nav);
  };

  const toast = msg => {
    if (toastEl) toastEl.remove();
    toastEl = h('div', { id: 'toast', role: 'status', text: msg });
    document.body.appendChild(toastEl);
    setTimeout(() => { if (toastEl) toastEl.remove(); toastEl = null; }, 2800);
  };
  // Back-button model (client-side only, no server calls):
  // a history "guard" entry exists ONLY while something is layered on top of the dash home
  // (library, a sheet, or the dash opened from the nav button). At dash home there is no guard,
  // so one Back press leaves the app natively (no dead press).
  const clearSheet = () => { if (sheet) sheet.remove(); sheet = null; };
  const needGuard = () => open && (!!sheet || view === 'library' || viaNav);
  const pushGuard = () => {
    if (guard || !open) return;
    try { history.pushState({ hnDash: 1 }, ''); guard = true; } catch (e) {}
  };
  // programmatic history.back() calls are counted (not timed) so their popstate is swallowed exactly once
  const bumpIgnore = () => {
    ignoreN++;
    clearTimeout(ignoreT);
    ignoreT = setTimeout(() => { ignoreN = 0; }, 1500);
  };
  const dropGuard = () => {
    if (!guard) return;
    guard = false;
    let ours = false;
    try { ours = !!(history.state && history.state.hnDash); } catch (e) {}
    // top entry is not ours (e.g. the lecture player's entry): never pop it; remember a ghost entry instead
    if (!ours) { ghosts++; return; }
    bumpIgnore();
    try { history.back(); } catch (e) { ignoreN = 0; }
  };
  const syncGuard = () => { if (needGuard()) pushGuard(); else dropGuard(); };
  const closeSheet = () => { clearSheet(); syncGuard(); };
  function onPop() {
    if (ignoreN > 0) { ignoreN--; return true; }
    if (!open && parked) { parked = false; show(view); return true; }
    // an orphan guard entry of ours reached the top: skip it so one press does one real step back
    if (ghosts > 0 && !(open && guard)) { ghosts--; try { history.back(); } catch (e) {} return true; }
    if (!open || !guard) return false;
    guard = false;
    if (sheet) clearSheet();
    else if (view === 'library') show('home');
    else if (viaNav) hide();
    syncGuard();
    return true;
  }
  function gate(on) {
    allowed = on;
    if (on) {
      ensureDom();
      nav.hidden = false;
      paintNav();
      if (want) { want = false; show('home'); }
      return;
    }
    want = false;
    if (parked) { parked = false; ghosts++; }
    hide();
    if (nav) nav.hidden = true;
  }
  const openSheet = (title, lines) => {
    clearSheet();
    sheet = h('div', { id: 'sheetBg', onclick: e => { if (e.target === sheet) closeSheet(); } },
      h('div', { class: 'sh', role: 'dialog', 'aria-label': title, dir: L() === 'ar' ? 'rtl' : 'ltr' },
        h('div', { class: 'mascot' }, ico('mascot')), h('h3', { text: title }), lines.map(x => h('p', { text: x })),
        h('button', { class: 'btn', type: 'button', text: T().ok, onclick: closeSheet })));
    document.body.appendChild(sheet);
    syncGuard();
  };

  // the ledger is read from storage once; after that the in-memory copy is the source of truth
  // (re-reading it in compute() could replace it with an older copy and lose the latest answers)
  let ledgerP = null;
  const ensureLedger = () => ledgerP || (ledgerP = API.dbGet('cfg', 'days').then(v => { ledger = v && v.c ? v : { c: {} }; }));
  async function loadLedger() { await ensureLedger(); }
  function writeLedger() {
    clearTimeout(ledgerT);
    ledgerT = 0;
    const keys = Object.keys(ledger.c).sort();
    while (keys.length > K.streakCap) delete ledger.c[keys.shift()];
    API.dbPut('cfg', 'days', ledger);
  }
  function saveLedger() {
    clearTimeout(ledgerT);
    if (document.hidden) { writeLedger(); return; }
    ledgerT = setTimeout(writeLedger, 400);
  }
  const recSig = rec => {
    const p = C.parseRec(rec), q = {};
    if (p.qa && p.qa.q) Object.keys(p.qa.q).forEach(id => { q[id] = Number(p.qa.q[id].n) || 0; });
    return { q, sd: p.lec && Array.isArray(p.lec.done) ? p.lec.done.length : 0 };
  };
  async function saveMeta(id, json) {
    const meta = C.buildMeta(json);
    await API.dbPut('meta', id, meta);
    if (DATA) DATA.meta[id] = meta;
  }
  function before(id, rec) { base[id] = Object.assign(recSig(rec), { t: Date.now() }); }
  async function track(id, rec) {
    const b = base[id];
    if (!b) return;
    const cur = recSig(rec);
    let add = 0;
    Object.keys(cur.q).forEach(k => { add += Math.max(0, cur.q[k] - (b.q[k] || 0)); });
    if (cur.sd > b.sd) add += K.streakMin;
    base[id] = Object.assign(cur, { t: b.t });
    if (add >= 3) {
      const rs = await remEnsure(), now = Date.now();
      rs.ev.push(now);
      rs.ev = rs.ev.filter(t => now - t < 45 * DAYMS).slice(-80);
      await remSave();
    }
    if (add > 0) {
      await ensureLedger();
      const day = C.dayKey(Date.now());
      ledger.c[day] = (ledger.c[day] || 0) + add;
      saveLedger();
    }
  }

  const REM = { s: null, card: null, asked: false };
  async function remEnsure() {
    if (REM.s) return REM.s;
    const v = await API.dbGet('cfg', 'rem');
    REM.s = v && typeof v === 'object' ? v : { on: null, bed: 23, ev: [], shown: [], last: null, ign: 0, pause: 0 };
    return REM.s;
  }
  const remSave = () => { if (REM.s) REM.s.lang = L(); return API.dbPut('cfg', 'rem', REM.s); };
  // asks the shell to (un)register background notifications; must be called straight from the tap
  const notifyAsk = on => {
    if (!API.notify) return;
    Promise.resolve(API.notify(on)).then(r => { if (on && (r === 'denied' || r === 'unsupported')) toast(T().toastNotifyNo); }).catch(() => {});
  };
  const isQuiet = (hr, bed) => ((hr - bed + 24) % 24) < QUIET_HOURS;
  const nearBed = (hr, bed) => ((bed - hr + 24) % 24) <= 3;
  const circ = (a, b) => Math.min((a - b + 24) % 24, (b - a + 24) % 24);
  function usualHour(ev, now) {
    const recent = ev.filter(t => now - t < 30 * DAYMS);
    if (recent.length < 4) return null;
    const hist = new Array(24).fill(0);
    recent.forEach(t => { hist[new Date(t).getHours()]++; });
    let best = -1, top = 0;
    for (let x = 0; x < 24; x++) {
      const v = hist[(x + 23) % 24] + 2 * hist[x] + hist[(x + 1) % 24];
      if (v > top) { top = v; best = x; }
    }
    return top >= 4 ? best : null;
  }
  function remResolve(now) {
    const s = REM.s, l = s.last;
    if (!l || l.done) return;
    if (s.ev.some(t => t >= l.t && t <= l.t + 3 * HOURMS)) { l.done = true; s.ign = 0; return; }
    if (now - l.t > 3 * HOURMS) {
      l.done = true;
      s.ign++;
      if (s.ign >= 3) { s.pause = now + 7 * DAYMS; s.ign = 0; }
    }
  }
  function remDecide(D, now, swShown) {
    const s = REM.s;
    if (s.on !== true || s.pause > now) return null;
    if ((swShown || []).some(t => C.dayKey(t) === C.dayKey(now))) return null;
    const hr = new Date(now).getHours();
    if (isQuiet(hr, s.bed) || D.st.todayCount >= GOAL) return null;
    const day = C.dayKey(now);
    if (s.shown.filter(t => C.dayKey(t) === day).length >= MAX_DAY) return null;
    if (s.shown.filter(t => now - t < 7 * DAYMS).length >= MAX_WEEK) return null;
    if (s.shown.length && now - s.shown[s.shown.length - 1] < 6 * HOURMS) return null;
    const u = usualHour(s.ev, now);
    if (u !== null) return circ(hr, u) <= 1 ? 'habit' : null;
    const lastStudy = s.ev.length ? s.ev[s.ev.length - 1] : 0;
    if (now - lastStudy > DAYMS && hr >= 9 && !nearBed(hr, s.bed)) return 'lapsed';
    return null;
  }
  async function remPrepare(D) {
    const s = await remEnsure(), now = Date.now();
    remResolve(now);
    if (!REM.card) {
      const sw = await API.dbGet('cfg', 'remsw');
      const why = remDecide(D, now, sw && Array.isArray(sw.shown) ? sw.shown : []);
      if (why) {
        s.shown.push(now);
        s.shown = s.shown.filter(t => now - t < 14 * DAYMS);
        s.last = { t: now, done: false };
        REM.card = { why, t: now };
      }
    }
    await remSave();
  }
  function sleepSheet() {
    const t = T();
    clearSheet();
    const chips = t.sleepOpts.map((label, i) => h('button', { class: 'btn blue', type: 'button', text: label, onclick: async () => {
      notifyAsk(true);
      const s = await remEnsure();
      s.on = true; s.bed = BED_CHOICES[i]; s.pause = 0; s.ign = 0;
      await remSave();
      closeSheet();
      render();
    } }));
    sheet = h('div', { id: 'sheetBg' },
      h('div', { class: 'sh', role: 'dialog', 'aria-label': t.sleepTitle, dir: L() === 'ar' ? 'rtl' : 'ltr' },
        h('div', { class: 'mascot' }, ico('mascot')), h('h3', { text: t.sleepTitle }), h('p', { text: t.sleepSub }), chips,
        h('button', { class: 'btn ghost', type: 'button', text: t.sleepNo, onclick: async () => {
          notifyAsk(false);
          const s = await remEnsure();
          s.on = false;
          await remSave();
          closeSheet();
          render();
        } })));
    document.body.appendChild(sheet);
    syncGuard();
  }
  async function askSleepOnce() {
    if (REM.asked) return;
    const s = await remEnsure();
    if (s.on !== null) { REM.asked = true; return; }
    REM.asked = true;
    sleepSheet();
  }

  async function compute() {
    const now = Date.now();
    const pack = (await API.dbGet('kv', 'pack')) || {};
    const prog = await API.dbAll('prog'), meta = await API.dbAll('meta');
    await loadLedger();
    const flat = C.flatten(pack.years);
    const sums = {}, mets = {};
    let i = 0;
    for (const l of flat) {
      if (meta[l.id] && prog[l.id]) {
        sums[l.id] = C.lectureSummary(meta[l.id], prog[l.id]);
        mets[l.id] = C.metrics(sums[l.id], now);
      }
      if (++i % 20 === 0) await yieldUi();
    }
    return { now, pack, flat, meta, prog, sums, mets, st: C.streak(ledger.c, now), strip: C.weekStrip(ledger.c, now), week: C.weekStats(Object.keys(sums).map(k => sums[k]), now) };
  }

  const subjectsOf = D => {
    const by = {};
    D.flat.forEach(l => { (by[l.subjectId] = by[l.subjectId] || { id: l.subjectId, name: l.subjectName, sem: l.semesterName, year: l.yearName, lectures: [] }).lectures.push(l); });
    return Object.keys(by).map(k => by[k]);
  };
  const statusOf = (D, l) => {
    const m = D.mets[l.id];
    if (!m) return (D.now - l.a * 1000 < 7 * DAYMS) ? 'fresh' : 'notOpened';
    if (m.reasons.some(r => r !== 'data')) return 'review';
    if (m.complete) return 'complete';
    return 'progress';
  };
  const secTitle = (meta, id, lang) => {
    const v = meta && meta.st ? meta.st[id] : null;
    let out = '';
    if (v && typeof v === 'object') out = (lang === 'ar' ? v.ar || v.en : v.en || v.ar) || '';
    else if (typeof v === 'string' && v.indexOf('[object') < 0) out = v;
    if (out) return out;
    const i = meta && Array.isArray(meta.secs) ? meta.secs.indexOf(id) : -1;
    return (lang === 'ar' ? 'الجزء ' : 'Part ') + (i >= 0 ? i + 1 : '');
  };
  const offline = () => API.offline();
  const dl = id => API.dlState(id);

  function suggestions(D) {
    const net = l => (offline() && dl(l.id) === 'none' ? 1 : 0);
    const un = D.flat.filter(l => !D.mets[l.id]).sort((a, b) => (a.a - b.a) || (a.order - b.order));
    un.sort((a, b) => net(a) - net(b));
    const part = D.flat.filter(l => D.mets[l.id] && D.mets[l.id].cov < 0.6 && !D.mets[l.id].complete).sort((a, b) => D.mets[a.id].cov - D.mets[b.id].cov);
    return un.concat(part);
  }
  function reviewList(D) {
    const order = { weak: 0, repeat: 1, time: 2, data: 3 };
    return D.flat.filter(l => D.mets[l.id] && D.mets[l.id].reasons.length).map(l => ({ l, m: D.mets[l.id] })).sort((a, b) => order[a.m.reasons[0]] - order[b.m.reasons[0]]);
  }
  function resumeList(D) {
    return Object.keys(D.sums).map(k => ({ id: k, ts: D.sums[k].lastTs })).filter(x => x.ts).sort((a, b) => b.ts - a.ts).map(x => D.flat.find(l => l.id === x.id)).filter(Boolean);
  }

  const busy = async (btn, label, fn) => {
    const kids = Array.from(btn.childNodes);
    btn.setAttribute('disabled', '');
    btn.textContent = label;
    try { return await fn(); } finally {
      btn.removeAttribute('disabled');
      btn.textContent = '';
      kids.forEach(n => btn.append(n));
    }
  };
  const lecError = r => {
    const t = T();
    if (r === 'offline') toast(t.toastOffline);
    else if (r === 'folder') toast(t.toastFolder);
    else if (r === 'storage') toast(t.toastStorage);
    else if (r === 'relogin') { hide(); toast(t.toastRelogin); } else toast(t.toastError);
  };
  const startLec = (btn, l, spec) => busy(btn, T().opening, async () => {
    const r = await API.openLecture(l.id, spec || null, l.name);
    if (r !== 'ok') lecError(r);
  });

  const levelChip = lv => h('span', { class: 'chip ' + (lv === 'mastered' ? 'ok' : lv === 'support' ? 'warn' : lv === 'few' ? 'mute' : ''), text: T().levels[lv] });
  const ringEl = (frac, color, label) => {
    const r = 26, c = 2 * Math.PI * r, d = document.createElement('div');
    d.className = 'ring';
    d.innerHTML = '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="#e3edf2" stroke-width="8"/><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + (c * Math.max(0, Math.min(1, frac))).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg>';
    d.append(h('b', { text: label }));
    return d;
  };

  function renderHome(D) {
    const t = T(), st = D.st;
    const free = !!D.pack.free, name = free ? '' : C.firstName(D.pack.name, PRE);
    const left = Math.max(0, GOAL - st.todayCount);
    const line = st.todayCount >= GOAL ? t.lineDone : (st.todayCount > 0 ? t.lineLeft(left) : t.lineStart);
    const hero = h('div', { class: 'hero' }, h('div', { class: 'heroin' },
      h('div', { class: 'pills' },
        h('div', { class: 'pill' }, ico('flame'), h('span', { text: st.streak > 0 ? st.streak + ' ' + t.dayWord(st.streak) : t.streakNone })),
        st.best > st.streak ? h('div', { class: 'pill rest', text: t.best(st.best) }) : null,
        st.credit ? h('div', { class: 'pill rest', text: t.rest }) : null),
      h('div', { class: 'greet' }, h('div', { class: 'mascot' }, ico('mascot')),
        h('div', null, h('h1', { class: 'hello' }, free || !name ? t.helloFree : [t.hello + ' ', h('bdi', { text: name })]), h('p', { class: 'sub', text: line })))));

    const wrap = h('div', { class: 'wrap lift' });
    const any = Object.keys(D.mets).length > 0;
    const sug = suggestions(D), rev = reviewList(D), res = resumeList(D);
    let cta = null;
    if (sug[0]) cta = { head: t.ctaStart, l: sug[0], label: t.begin, spec: null };
    else if (rev[0]) cta = { head: t.ctaReview, l: rev[0].l, label: t.begin, spec: rev[0].m.reviewIds.length ? { mode: 'test', ids: rev[0].m.reviewIds.slice(0, 8), source: 'review' } : null };
    else if (res[0]) cta = { head: t.ctaResume, l: res[0], label: t.resume, spec: null };
    if (REM.card) {
      const b = h('button', { class: 'btn sm', type: 'button' }, ico('play'), h('span', { text: cta ? t.begin : t.nav.library }));
      b.addEventListener('click', () => { REM.card = null; if (cta) startLec(b, cta.l, cta.spec); else show('library'); });
      wrap.append(h('div', { class: 'card remind' },
        h('div', { class: 'mascot' }, ico('mascot')),
        h('div', { class: 'grow' }, h('p', { class: 'nm', text: REM.card.why === 'habit' ? t.remHabit : t.remLapsed }),
          h('div', { class: 'row', style: 'display:flex;gap:10px;margin-top:10px' }, b,
            h('button', { class: 'ibtn', type: 'button', text: t.remLater, onclick: () => { REM.card = null; render(); } })))));
    }
    const card = h('div', { class: 'card' });
    if (cta) {
      const needNet = offline() && dl(cta.l.id) === 'none';
      card.append(h('div', { class: 'ctahead' }, ico('star'), h('span', { text: cta.head })), h('div', { class: 'ctaname', text: cta.l.name }), h('div', { class: 'ctasub', text: cta.l.subjectName }));
      const b = h('button', { class: 'btn', type: 'button', disabled: needNet ? '' : null }, ico('play'), h('span', { text: cta.label }));
      b.addEventListener('click', () => startLec(b, cta.l, cta.spec));
      card.append(b);
    } else card.append(h('p', { class: 'ctaname', text: any ? t.none : t.empty }));
    wrap.append(card);

    wrap.append(h('div', { class: 'card' }, h('div', { class: 'goal' },
      h('div', { class: 'grow' }, h('div', { class: 'sec', style: 'margin-bottom:8px', text: t.goal }), h('div', { class: 'gbar' }, h('i', { style: 'width:' + Math.max(8, Math.min(100, pct(st.todayCount / GOAL))) + '%' }))),
      h('div', { class: 'gnum', text: Math.min(st.todayCount, 99) + '/' + GOAL }))));

    wrap.append(h('div', { class: 'card' }, h('div', { class: 'sec', text: t.week }),
      h('div', { class: 'strip' }, D.strip.map((d, i) => h('div', { class: 'dayc' + (d.done ? ' on' : '') + (i === 6 ? ' today' : '') }, h('i', null, d.done ? ico('check') : null), d.day.slice(8))))));

    if (rev.length) {
      const sc = h('div', { class: 'hscroll' });
      rev.slice(0, 6).forEach(r => {
        const rids = r.m.reviewIds.slice(0, 8), n = rids.length, needNet = offline() && dl(r.l.id) === 'none';
        const b = h('button', { class: 'btn sm blue', type: 'button', disabled: needNet ? '' : null }, ico('play'), h('span', { text: n ? t.reviewGo(n) : t.begin }));
        b.addEventListener('click', () => startLec(b, r.l, n ? { mode: 'test', ids: rids, source: 'review' } : null));
        sc.append(h('div', { class: 'rcard' }, h('div', { class: 'rname', text: r.l.name }), h('span', { class: 'chip warn', text: t.reasons[r.m.reasons[0]] }), b));
      });
      wrap.append(h('div', null, h('div', { class: 'sec', style: 'padding-inline:4px', text: t.reviewTitle }), sc));
    }

    wrap.append(h('button', { class: 'more' + (expanded ? ' up' : ''), type: 'button', onclick: () => { expanded = !expanded; render(); } }, h('span', { text: expanded ? t.less : t.more }), ico('chev')));
    if (expanded) wrap.append(expandedBlock(D));
    return h('div', null, hero, wrap);
  }

  function expandedBlock(D) {
    const t = T(), box = h('div', { style: 'display:flex;flex-direction:column;gap:16px' });
    const wk = D.week;
    box.append(h('div', { class: 'tiles' },
      h('div', { class: 'tile' }, h('b', { text: wk.answers }), h('span', { text: t.statAnswers })),
      h('div', { class: 'tile' }, h('b', { text: wk.lectures }), h('span', { text: t.statLectures })),
      h('div', { class: 'tile' }, h('b', { text: wk.fresh }), h('span', { text: t.statNew }))));
    const subs = subjectsOf(D).filter(s => s.lectures.some(l => D.mets[l.id]));
    if (subs.length) {
      const card = h('div', { class: 'card' }, h('div', { class: 'sec', text: t.subjects }));
      subs.forEach(s => {
        const qs = [], lecs = s.lectures.filter(l => D.mets[l.id]);
        let nq = 0, nt = 0;
        lecs.forEach(l => { qs.push(...D.sums[l.id].qs); nq += D.sums[l.id].qs.length; nt += D.sums[l.id].nq; });
        const a = C.aggregate(qs, D.now, K.minLecture), cov = nt ? nq / nt : 0;
        card.append(h('div', { class: 'subj' },
          ringEl(a.enough ? a.M : 0, a.enough ? 'var(--royal)' : '#cfdde5', a.enough ? pct(a.M) + '%' : '•'),
          h('div', { class: 'grow' }, h('div', { class: 'nm', text: s.name }),
            h('div', { class: 'tiny' }, levelChip(C.levelOf(a)), h('span', { class: 'chip mute', text: t.covLabel + ' ' + pct(cov) + '%' }), a.enough ? h('span', { class: 'chip mute', text: t.retLabel + ' ' + pct(a.ret) + '%' }) : null))));
      });
      box.append(card);
    }
    const secs = [];
    D.flat.forEach(l => {
      const m = D.mets[l.id];
      if (!m) return;
      Object.keys(m.sections).forEach(k => {
        const a = m.sections[k];
        if (a.enough && k !== '-') secs.push({ l, title: secTitle(D.meta[l.id], k, L()), a });
      });
    });
    secs.sort((x, y) => x.a.M - y.a.M);
    const weak = secs.filter(x => x.a.M < K.good).slice(0, 5);
    if (weak.length) {
      const c2 = h('div', { class: 'card' }, h('div', { class: 'sec', text: t.weakParts }));
      weak.forEach(x => c2.append(h('div', { class: 'part' }, h('div', { class: 'grow' }, h('div', { class: 'nm', text: x.title }), h('div', { class: 'mini', text: x.l.name })), levelChip(C.levelOf(x.a)))));
      box.append(c2);
    }
    const im = wk.improved;
    if (im.n >= K.minLecture) box.append(h('div', { class: 'card' }, h('p', { class: 'nm', text: t.improveLine(im.n, pct(im.before / im.n), pct(im.after / im.n)) })));
    const rs = REM.s;
    if (rs) {
      const on = rs.on === true;
      const sw = h('button', { class: 'ibtn' + (on ? ' ok' : ''), type: 'button', role: 'switch', 'aria-checked': on ? 'true' : 'false', text: on ? t.remOn : t.remOff, onclick: async () => {
        notifyAsk(!on);
        rs.on = !on;
        if (rs.on) { rs.pause = 0; rs.ign = 0; }
        REM.card = null;
        await remSave();
        render();
      } });
      box.append(h('div', { class: 'card' },
        h('div', { style: 'display:flex;align-items:center;gap:10px' }, h('div', { class: 'sec grow', style: 'margin:0', text: t.remTitle }), sw),
        on ? h('button', { class: 'ibtn', style: 'margin-top:10px', type: 'button', text: t.remBed(rs.bed) + ' · ' + t.remChange, onclick: sleepSheet }) : null,
        h('p', { class: 'mini', style: 'margin-top:10px', text: t.remNote })));
    }
    return box;
  }

  function renderLibrary(D) {
    const t = T(), w = h('div', { class: 'wrap' });
    const subs = subjectsOf(D).sort((a, b) => b.lectures.filter(l => D.mets[l.id]).length - a.lectures.filter(l => D.mets[l.id]).length);
    if (!subs.length) w.append(h('div', { class: 'card' }, h('p', { class: 'ctaname', text: t.empty })));
    subs.forEach(s => {
      const opened = s.lectures.filter(l => D.mets[l.id]), finalList = s.lectures.some(l => l.last);
      const qs = []; opened.forEach(l => qs.push(...D.sums[l.id].qs));
      const a = C.aggregate(qs, D.now, K.minLecture);
      const frac = s.lectures.length ? opened.length / s.lectures.length : 0;
      const det = h('details', { class: 'sc' },
        h('summary', null,
          h('div', { class: 'badge', text: Array.from(s.name || '?')[0] }),
          h('div', { class: 'grow' }, h('div', { class: 'nm', text: s.name }), h('div', { class: 'mini', text: t.subjLectures(opened.length, s.lectures.length, finalList) }), h('div', { class: 'tiny' }, levelChip(C.levelOf(a)))),
          ringEl(frac, 'var(--pm)', pct(frac) + '%')));
      s.lectures.forEach(l => det.append(lectureRow(D, l)));
      w.append(det);
    });
    w.append(h('button', { class: 'acct', type: 'button', text: t.account, onclick: () => hide(!viaNav) }));
    return h('div', null, h('h1', { class: 'ltitle', text: t.libTitle }), w);
  }

  function lectureRow(D, l) {
    const t = T(), m = D.mets[l.id], stt = statusOf(D, l), state = dl(l.id), needNet = offline() && state === 'none';
    const start = h('button', { class: 'btn sm', type: 'button', disabled: needNet ? '' : null }, ico('play'), h('span', { text: t.begin }));
    start.addEventListener('click', () => startLec(start, l));
    const chips = h('div', { class: 'tiny' }, h('span', { class: 'chip' + (stt === 'review' ? ' warn' : stt === 'complete' ? ' ok' : stt === 'notOpened' ? ' mute' : ''), text: t.chips[stt] }), m ? levelChip(m.level) : null);
    const stateEl = h('div', { class: 'acts' });
    if (state === 'pinned') {
      const del = h('button', { class: 'ibtn danger', type: 'button' }, ico('trash'), h('span', { text: t.del }));
      let armed = 0;
      del.addEventListener('click', async () => {
        if (!armed) { armed = 1; del.lastChild.textContent = t.confirm; setTimeout(() => { armed = 0; if (del.isConnected) del.lastChild.textContent = t.del; }, 3000); return; }
        del.setAttribute('disabled', '');
        await API.del(l.id);
        refresh();
      });
      stateEl.append(h('div', { class: 'state ok' }, ico('check'), h('span', { text: t.downloaded })), del);
    } else if (state === 'temp') {
      const pin = h('button', { class: 'ibtn', type: 'button' }, ico('pin'), h('span', { text: t.pin }));
      pin.addEventListener('click', async () => { pin.setAttribute('disabled', ''); await API.pin(l.id); refresh(); });
      const del = h('button', { class: 'ibtn danger', type: 'button', 'aria-label': t.del }, ico('trash'));
      del.addEventListener('click', async () => { del.setAttribute('disabled', ''); await API.del(l.id); refresh(); });
      stateEl.append(h('span', { class: 'chip mute', text: t.temp }), h('div', { style: 'display:flex;gap:8px' }, pin, del));
    } else {
      const d = h('button', { class: 'ibtn', type: 'button', disabled: offline() ? '' : null }, ico('dl'), h('span', { text: t.download }));
      d.addEventListener('click', async () => {
        d.setAttribute('disabled', ''); d.lastChild.textContent = t.working;
        const r = await API.download(l.id, l.name);
        if (r === 'error') toast(t.toastDl); else if (r !== 'ok') lecError(r);
        refresh();
      });
      stateEl.append(h('div'), d);
    }
    return h('div', { class: 'lec' },
      h('div', { class: 'lrow' }, h('div', { class: 'dot ' + stt }, ico(stt === 'complete' ? 'check' : 'star')), h('div', { class: 'grow' }, h('div', { class: 'nm', text: l.name }), chips), start),
      stateEl);
  }

  function render() {
    if (!root || !DATA) return;
    root.setAttribute('dir', L() === 'ar' ? 'rtl' : 'ltr');
    root.setAttribute('lang', L());
    const keep = root.scrollTop;
    root.textContent = '';
    root.append(view === 'home' ? renderHome(DATA) : renderLibrary(DATA));
    root.scrollTop = keep;
    paintNav();
  }
  function paintNav() {
    if (!nav) return;
    const t = T().nav, goLib = open && view === 'home';
    nav.textContent = '';
    nav.append(ico(goLib ? 'lib' : 'home'), h('span', { text: goLib ? t.library : t.home }));
  }

  async function refresh() {
    if (loading) return;
    loading = true;
    try {
      DATA = await compute();
      await remPrepare(DATA);
      render();
      if (open && view === 'home') askSleepOnce();
    } finally { loading = false; }
  }
  async function show(v) {
    ensureDom();
    view = v || 'home';
    open = true;
    root.hidden = false; nav.hidden = false;
    paintNav();
    syncGuard();
    if (!DATA) await refresh(); else { render(); refresh(); }
  }
  function hide(keep) {
    if (!root) return;
    clearSheet();
    if (keep === true) {
      // going to the account page: keep one entry so Back returns to the dash
      if (!guard) pushGuard();
      if (guard) { guard = false; parked = true; }
    } else { dropGuard(); }
    viaNav = false;
    open = false; root.hidden = true;
    paintNav();
  }
  async function autoShow() {
    if (autoDone) return;
    autoDone = true;
    const pack = await API.dbGet('kv', 'pack');
    if (!pack) return;
    ensureDom();
    if (!allowed) { want = true; return; }
    await show('home');
  }
  function relabel() { paintNav(); if (open) render(); }

  async function after(id, rec, startedAt) {
    await track(id, rec);
    if (!DATA) { refresh(); return; }
    const meta = DATA.meta[id] || (await API.dbGet('meta', id));
    const prevSum = DATA.sums[id];
    if (!meta) { refresh(); return; }
    const sum = C.lectureSummary(meta, rec);
    const sess = sum.qs.filter(q => q.tl >= startedAt);
    let up = 0, weak = 0, answers = 0;
    sess.forEach(q => {
      const prevM = prevSum ? (prevSum.qs.find(x => x.id === q.id) || { m: K.prior }).m : K.prior;
      if (q.m - prevM >= 0.15) up++;
      if (!q.lastOk) weak++;
      answers += q.ev.filter(e => e[0] >= startedAt).length;
    });
    await refresh();
    if (answers < K.streakMin || learnedBusy) return;
    learnedBusy = true;
    const t = T(), lines = [];
    if (up) lines.push(t.learnedUp(up));
    if (weak) lines.push(t.learnedWeak(weak));
    if (!lines.length) lines.push(t.learnedNone);
    openSheet(t.learnedTitle, lines);
    learnedBusy = false;
  }

  window.HNDash = {
    init(api) {
      API = api; ensureDom();
      document.addEventListener('visibilitychange', () => { if (document.hidden && ledgerT) writeLedger(); });
    },
    autoShow, gate, onPop, relabel, saveMeta, before, track, after,
    say(key, extra) { const msg = T()[key]; if (msg) toast(msg + (extra || '')); }
  };
})();
