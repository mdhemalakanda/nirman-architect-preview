/* Forms: consultation (multi-step), appointment, contact.
   Nothing is stored. Submit opens WhatsApp / email with a ready message;
   the visitor still has to press Send there. */
(function () {
  var WA = '8801811605349', EMAIL = 'nacorporation23@gmail.com';
  function $(id) { return document.getElementById(id); }
  function val(id) { var e = $(id); return e ? e.value.trim() : ''; }
  function lang() { return window.NirmanLang.get(); }
  function t(bn, en) { return lang() === 'bn' ? bn : en; }
  function waLink(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
  function mailLink(subject, msg) {
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(msg);
  }
  function markBad(id, bad) {
    var e = $(id); if (!e) return;
    var f = e.closest('.field'); if (f) f.classList.toggle('bad', bad);
    e.setAttribute('aria-invalid', bad ? 'true' : 'false');
  }
  function phoneOk(v) {
    var d = v.replace(/[\s-]/g, '');
    return /^(\+880|880|0)1[3-9]\d{8}$/.test(d);
  }
  function emailOk(v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function chipGroup(id) {
    var box = $(id); if (!box) return { get: function () { return ''; } };
    var btns = Array.prototype.slice.call(box.querySelectorAll('.chipbtn'));
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('sel'); b.setAttribute('aria-pressed', 'true');
        box.dispatchEvent(new CustomEvent('chipchange', { bubbles: true }));
      });
    });
    return { get: function () {
      var s = box.querySelector('.chipbtn.sel');
      return s ? (lang() === 'bn' ? s.getAttribute('data-val-bn') : s.getAttribute('data-val-en')) : '';
    } };
  }

  document.addEventListener('DOMContentLoaded', function () {

    /* ---------- Consultation multi-step ---------- */
    var form = $('consultForm');
    if (form) {
      var step = 1, total = 4, ptype = '';
      var budget = chipGroup('budgetChips');
      var startWhen = chipGroup('startChips');
      var cards = Array.prototype.slice.call(form.querySelectorAll('.type-card'));
      cards.forEach(function (c) {
        c.addEventListener('click', function () {
          cards.forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
          c.classList.add('sel'); c.setAttribute('aria-pressed', 'true');
          ptype = c.getAttribute('data-type');
          $('typeErr').style.display = 'none';
          sync();
        });
      });
      function typeLabel() {
        var c = form.querySelector('.type-card.sel');
        if (!c) return '';
        return lang() === 'bn' ? c.getAttribute('data-label-bn') : c.getAttribute('data-label-en');
      }
      function servicesPicked() {
        return Array.prototype.slice.call(form.querySelectorAll('input[name=svc]:checked'))
          .map(function (i) { return lang() === 'bn' ? i.getAttribute('data-bn') : i.getAttribute('data-en'); });
      }
      function data() {
        return {
          type: typeLabel(), loc: val('cLoc'), plot: val('cPlot'), area: val('cArea'),
          floors: val('cFloors'), svcs: servicesPicked(), details: val('cDetails'),
          budget: budget.get(), start: startWhen.get(), notes: val('cNotes'),
          name: val('cName'), phone: val('cPhone'), email: val('cEmail'), msg: val('cMsg')
        };
      }
      function message() {
        var d = data(), L = [];
        L.push(t('আসসালামু আলাইকুম, আমি Nirman Architect\'s & Construction Ltd-এর ওয়েবসাইট থেকে প্রজেক্টের তথ্য পাঠাচ্ছি।',
                 'Hello, I am sending my project details from the Nirman Architect\'s & Construction Ltd website.'));
        L.push('');
        if (d.type) L.push(t('প্রজেক্টের ধরন: ', 'Project type: ') + d.type);
        if (d.loc) L.push(t('জায়গা/ঠিকানা: ', 'Location: ') + d.loc);
        if (d.plot) L.push(t('জমির পরিমাণ: ', 'Plot size: ') + d.plot);
        if (d.area) L.push(t('আনুমানিক আয়তন: ', 'Approx. area: ') + d.area);
        if (d.floors) L.push(t('তলা: ', 'Floors: ') + d.floors);
        if (d.svcs.length) L.push(t('যে সার্ভিস লাগবে: ', 'Services needed: ') + d.svcs.join(', '));
        if (d.details) L.push(t('আরও তথ্য: ', 'More details: ') + d.details);
        if (d.budget) L.push(t('বাজেটের ধারণা: ', 'Budget idea: ') + d.budget);
        if (d.start) L.push(t('কাজ শুরুর ইচ্ছা: ', 'Preferred start: ') + d.start);
        if (d.notes) L.push(t('নোট: ', 'Notes: ') + d.notes);
        L.push('');
        if (d.name) L.push(t('নাম: ', 'Name: ') + d.name);
        if (d.phone) L.push(t('ফোন/WhatsApp: ', 'Phone/WhatsApp: ') + d.phone);
        if (d.email) L.push(t('ইমেইল: ', 'Email: ') + d.email);
        if (d.msg) L.push(t('বার্তা: ', 'Message: ') + d.msg);
        return L.join('\n');
      }
      function sync() {
        var d = data();
        var rows = [];
        if (d.type) rows.push([t('ধরন', 'Type'), d.type]);
        if (d.loc) rows.push([t('জায়গা', 'Location'), d.loc]);
        if (d.plot) rows.push([t('জমি', 'Plot'), d.plot]);
        if (d.floors) rows.push([t('তলা', 'Floors'), d.floors]);
        if (d.svcs.length) rows.push([t('সার্ভিস', 'Services'), d.svcs.join(', ')]);
        if (d.budget) rows.push([t('বাজেট', 'Budget'), d.budget]);
        if (d.start) rows.push([t('শুরু', 'Start'), d.start]);
        if (d.name) rows.push([t('নাম', 'Name'), d.name]);
        var box = $('liveSummary');
        if (box) box.innerHTML = rows.length
          ? rows.map(function (r) { return '<li><b>' + r[0] + ':</b> ' + r[1].replace(/</g, '&lt;') + '</li>'; }).join('')
          : '<li class="none">' + t('এখনো কিছু বাছাই করেননি', 'Nothing selected yet') + '</li>';
        /* review */
        var rev = $('reviewBox');
        if (rev) {
          var all = [
            [t('প্রজেক্টের ধরন', 'Project type'), d.type || '—', 1],
            [t('জায়গা/ঠিকানা', 'Location'), d.loc || '—', 2],
            [t('জমি / আয়তন / তলা', 'Plot / area / floors'),
              [d.plot, d.area, d.floors].filter(Boolean).join(' · ') || '—', 2],
            [t('সার্ভিস', 'Services'), d.svcs.join(', ') || '—', 2],
            [t('বাজেট ও সময়', 'Budget & timing'),
              [d.budget, d.start].filter(Boolean).join(' · ') || '—', 3],
            [t('নাম ও ফোন', 'Name & phone'),
              [d.name, d.phone].filter(Boolean).join(' · ') || '—', 4]
          ];
          rev.innerHTML = all.map(function (r) {
            return '<div><dt>' + r[0] + '</dt><dd>' + String(r[1]).replace(/</g, '&lt;') +
              '</dd><button type="button" data-goto="' + r[2] + '">' + t('বদলান', 'Edit') + '</button></div>';
          }).join('');
          rev.querySelectorAll('[data-goto]').forEach(function (b) {
            b.addEventListener('click', function () { go(+b.getAttribute('data-goto')); });
          });
        }
        var prev = $('waPreview');
        if (prev) prev.textContent = message();
        var wa = $('consultWa'), em = $('consultMail');
        if (wa) wa.href = waLink(message());
        if (em) em.href = mailLink(t('নতুন প্রজেক্টের তথ্য — ওয়েবসাইট থেকে', 'New project inquiry — from website'), message());
      }
      function validStep(n) {
        if (n === 1) {
          var ok = !!ptype;
          $('typeErr').style.display = ok ? 'none' : 'block';
          return ok;
        }
        if (n === 2) {
          var ok2 = val('cLoc').length > 1;
          markBad('cLoc', !ok2);
          if (!ok2) $('cLoc').focus();
          return ok2;
        }
        if (n === 4) {
          var okN = val('cName').length > 1, okP = phoneOk(val('cPhone')), okE = emailOk(val('cEmail'));
          markBad('cName', !okN); markBad('cPhone', !okP); markBad('cEmail', !okE);
          if (!okN) $('cName').focus(); else if (!okP) $('cPhone').focus(); else if (!okE) $('cEmail').focus();
          return okN && okP && okE;
        }
        return true;
      }
      function go(n) {
        step = n;
        form.querySelectorAll('.fstep').forEach(function (s) {
          s.classList.toggle('on', +s.getAttribute('data-step') === n);
        });
        document.querySelectorAll('.steps-nav div').forEach(function (d, i) {
          d.classList.toggle('on', i + 1 === n);
          d.classList.toggle('done', i + 1 < n);
        });
        var bar = $('stepBar');
        if (bar) bar.style.width = (n / total * 100) + '%';
        sync();
        var top = form.getBoundingClientRect().top + window.scrollY - 90;
        if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
      }
      form.querySelectorAll('[data-next]').forEach(function (b) {
        b.addEventListener('click', function () { if (validStep(step)) go(Math.min(total, step + 1)); });
      });
      form.querySelectorAll('[data-back]').forEach(function (b) {
        b.addEventListener('click', function () { go(Math.max(1, step - 1)); });
      });
      form.addEventListener('input', sync);
      form.addEventListener('change', sync);
      document.addEventListener('chipchange', sync);
      document.addEventListener('nirman:lang', sync);
      ['consultWa', 'consultMail'].forEach(function (id) {
        var a = $(id);
        if (a) a.addEventListener('click', function (e) {
          if (!validStep(4)) { e.preventDefault(); }
        });
      });
      sync();
    }

    /* ---------- Appointment ---------- */
    var appt = $('apptForm');
    if (appt) {
      var meet = chipGroup('meetChips');
      var time = chipGroup('timeChips');
      var dateEl = $('aDate');
      if (dateEl) dateEl.min = new Date().toISOString().slice(0, 10);
      function aMsg() {
        var L = [t('আসসালামু আলাইকুম, আমি একটি মিটিংয়ের জন্য অনুরোধ পাঠাচ্ছি।',
                   'Hello, I would like to request a meeting.'), ''];
        if (val('aName')) L.push(t('নাম: ', 'Name: ') + val('aName'));
        if (val('aPhone')) L.push(t('ফোন: ', 'Phone: ') + val('aPhone'));
        if (val('aEmail')) L.push(t('ইমেইল: ', 'Email: ') + val('aEmail'));
        if (meet.get()) L.push(t('মিটিংয়ের ধরন: ', 'Meeting type: ') + meet.get());
        if (val('aType')) L.push(t('প্রজেক্টের ধরন: ', 'Project type: ') + val('aType'));
        if (val('aDate')) L.push(t('পছন্দের তারিখ: ', 'Preferred date: ') + val('aDate'));
        if (time.get()) L.push(t('পছন্দের সময়: ', 'Preferred time: ') + time.get());
        if (val('aNotes')) L.push(t('নোট: ', 'Notes: ') + val('aNotes'));
        L.push('', t('(এটি শুধু অনুরোধ — সময় নিশ্চিত করে জানাবেন, অনুগ্রহ করে।)',
                     '(This is a request only — please confirm the time.)'));
        return L.join('\n');
      }
      function aSync() {
        var wa = $('apptWa'), em = $('apptMail'), prev = $('apptPreview');
        if (prev) prev.textContent = aMsg();
        if (wa) wa.href = waLink(aMsg());
        if (em) em.href = mailLink(t('মিটিংয়ের অনুরোধ — ওয়েবসাইট থেকে', 'Meeting request — from website'), aMsg());
      }
      function aValid() {
        var okN = val('aName').length > 1, okP = phoneOk(val('aPhone')),
            okE = emailOk(val('aEmail')), okD = !!val('aDate');
        markBad('aName', !okN); markBad('aPhone', !okP); markBad('aEmail', !okE); markBad('aDate', !okD);
        var err = $('apptErr');
        var okT = !!time.get(), okM = !!meet.get();
        if (err) {
          err.style.display = (okT && okM) ? 'none' : 'block';
          err.textContent = t('মিটিংয়ের ধরন আর পছন্দের সময় বাছাই করুন।',
                              'Please choose the meeting type and a preferred time.');
        }
        if (!okN) $('aName').focus(); else if (!okP) $('aPhone').focus(); else if (!okD) $('aDate').focus();
        return okN && okP && okE && okD && okT && okM;
      }
      appt.addEventListener('input', aSync);
      appt.addEventListener('change', aSync);
      document.addEventListener('chipchange', aSync);
      document.addEventListener('nirman:lang', aSync);
      ['apptWa', 'apptMail'].forEach(function (id) {
        var a = $(id);
        if (a) a.addEventListener('click', function (e) { if (!aValid()) e.preventDefault(); });
      });
      aSync();
    }

    /* ---------- Contact ---------- */
    var contact = $('contactForm');
    if (contact) {
      function cMsg() {
        var L = [t('আসসালামু আলাইকুম, ওয়েবসাইট থেকে বার্তা পাঠাচ্ছি।',
                   'Hello, I am writing from your website.'), ''];
        if (val('kName')) L.push(t('নাম: ', 'Name: ') + val('kName'));
        if (val('kPhone')) L.push(t('ফোন: ', 'Phone: ') + val('kPhone'));
        if (val('kMsg')) L.push('', val('kMsg'));
        return L.join('\n');
      }
      function cSync() {
        var wa = $('contactWa'), em = $('contactMail');
        if (wa) wa.href = waLink(cMsg());
        if (em) em.href = mailLink(t('ওয়েবসাইট থেকে বার্তা', 'Message from website'), cMsg());
      }
      function cValid() {
        var okN = val('kName').length > 1, okP = phoneOk(val('kPhone')), okM = val('kMsg').length > 2;
        markBad('kName', !okN); markBad('kPhone', !okP); markBad('kMsg', !okM);
        if (!okN) $('kName').focus(); else if (!okP) $('kPhone').focus(); else if (!okM) $('kMsg').focus();
        return okN && okP && okM;
      }
      contact.addEventListener('input', cSync);
      document.addEventListener('nirman:lang', cSync);
      ['contactWa', 'contactMail'].forEach(function (id) {
        var a = $(id);
        if (a) a.addEventListener('click', function (e) { if (!cValid()) e.preventDefault(); });
      });
      cSync();
    }
  });
})();
