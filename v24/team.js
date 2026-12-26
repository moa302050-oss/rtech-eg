/* R-TECH v22 — the team's day, as demo data.
   What the owner asked to see: when each member came in and left, what he got
   done today, and where he stopped. Nothing here is invented per render: the
   whole block is one seed, so two screens can never show two different numbers.
   Presence (شغال دلوقتي) is NOT decided here: it comes from the heartbeat the app
   already writes, so a phone that closes turns grey on its own. */
window.RT_TEAM = (function () {
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  /* a day label that follows the calendar instead of a date typed into the file */
  function dayLabel(back) {
    var d = new Date();
    d.setDate(d.getDate() - back);
    return DAYS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1);
  }

  /* 24h in the seed, «9:15 ص» on the screen — Latin digits, like every other
     number on the owner's screens */
  function fmt(hhmm) {
    if (!hhmm) return '';
    var p = String(hhmm).split(':');
    var h = parseInt(p[0], 10), m = p[1] || '00';
    var suf = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + m + ' ' + suf;
  }

  /* one entry per member, in the same order the الأعضاء list shows them.
     last7[0] is today; the rest is yesterday backwards. out:null means he is
     still in, out:'' means he did not come in that day. */
  var M = {
    m1: {
      todayIn: '08:40', todayOut: null,
      nums: { rev: 2, leads: 4, view: 1 },
      last7: [['08:40', null], ['08:55', '18:30'], ['09:10', '17:45'], ['08:30', '16:20'], ['09:25', '18:05'], ['', ''], ['10:00', '15:40']],
      work: [
        { t: '12:20', what: 'اعتمد وحدة ونشرها', obj: 'RT-201' },
        { t: '11:05', what: 'رفض وحدة ورجّعها للتعديل', obj: 'RT-207' },
        { t: '09:10', what: 'راجع أرقام امبارح وطابور المراجعة' }
      ],
      late: null
    },
    m2: {
      todayIn: '09:15', todayOut: null,
      nums: { rev: 3, leads: 5, view: 2 },
      last7: [['09:15', null], ['09:05', '18:20'], ['09:30', '17:10'], ['09:00', '18:00'], ['08:50', '16:45'], ['', ''], ['09:20', '17:30']],
      work: [
        { t: '12:04', what: 'ردّت على ليد واتساب', obj: 'RT-203' },
        { t: '11:20', what: 'راجعت وحدة ورفعتها للمالك', obj: 'RT-201' },
        { t: '10:35', what: 'عيّنت ليد لكريم', obj: 'RT-207' },
        { t: '09:40', what: 'فتحت الطابور وراجعت الليدز الجديدة' }
      ],
      late: null
    },
    m3: {
      todayIn: '10:30', todayOut: '11:40',
      nums: { rev: 1, leads: 6, view: 2 },
      last7: [['10:30', '11:40'], ['09:40', '18:10'], ['10:05', '17:20'], ['09:15', '16:30'], ['09:00', '17:00'], ['', ''], ['11:00', '16:15']],
      work: [
        { t: '11:40', what: 'جهّز معاينة وخرج', obj: 'RT-202' },
        { t: '10:55', what: 'كلّم عميل على واتساب', obj: 'RT-205' },
        { t: '10:05', what: 'رفع وحدة للمراجعة', obj: 'RT-203' }
      ],
      late: { what: 'معاينة مستنية تأكيد من العميل من أمس', obj: 'RT-202' }
    },
    m4: {
      todayIn: '', todayOut: '',
      nums: { rev: 0, leads: 0, view: 0 },
      last7: [['', ''], ['', ''], ['', ''], ['', ''], ['', ''], ['', ''], ['', '']],
      work: [],
      late: { what: 'دعوة مفتوحة من 24/12 ولسه مادخلش' }
    },
    m5: {
      todayIn: '09:50', todayOut: null,
      nums: { rev: 4, leads: 0, view: 0 },
      last7: [['09:50', null], ['09:35', '17:50'], ['10:00', '18:15'], ['09:45', '17:05'], ['09:30', '16:40'], ['', ''], ['10:10', '15:20']],
      work: [
        { t: '11:50', what: 'جهّز صور وحدة جديدة', obj: 'RT-204' },
        { t: '10:20', what: 'راجع وصف 3 وحدات قبل النشر' },
        { t: '09:50', what: 'دخل وفتح الطابور' }
      ],
      late: null
    }
  };

  /* when each decision is due. The queue carries the code, so the chip follows
     the unit and not its position in the list. */
  var DUE = {
    'RT-201': 'today',
    'RT-202': 'late',
    'RT-203': 'soon',
    'RT-204': 'today',
    'RT-205': 'soon'
  };
  var DUE_TEXT = { today: 'مستحق النهاردة', soon: 'فاضل يوم', late: 'متأخر يوم' };

  return {
    members: M,
    due: DUE,
    dueText: DUE_TEXT,
    dayLabel: dayLabel,
    fmt: fmt,
    order: ['m2', 'm3', 'm4', 'm5'],
    /* what the strip adds up: the team's day, member by member */
    totals: function () {
      var t = { rev: 0, leads: 0, view: 0 };
      Object.keys(M).forEach(function (k) {
        if (k === 'm1') return;
        t.rev += M[k].nums.rev; t.leads += M[k].nums.leads; t.view += M[k].nums.view;
      });
      return t;
    }
  };
})();
