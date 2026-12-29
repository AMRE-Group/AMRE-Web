/* ════════════════════════════════════════════════════════════════════
   AMRE shared form logic
   - Auto-detects forms via [data-amre-form]
   - Form type via data-form-type="contact" | "valuation"
   - Source via data-source="amre.group/path/"
   - Property context (listing pages) via data-property="123 Main St"
   - Wires chip selectors, validation, and dual-send EmailJS pattern
   - Spam traps on every form (added 2026-12-03): injected honeypot, 3-second
     time trap, and a 2+ links check on the message. A trapped submission sees
     the normal success state but nothing is sent and no lead is counted.
   - Requires EmailJS SDK (@emailjs/browser@4) loaded before this script
   ════════════════════════════════════════════════════════════════════ */

(function(){
  // ── Credentials ──
  var EMAILJS_PUBLIC_KEY = 'yWt3TMJ6ysOrH3vH1';
  var EMAILJS_SERVICE_ID = 'service_rvg801y';

  // ── Template registry per form type ──
  var TEMPLATES = {
    contact:   { lead: 'template_9y2zh4b', user: 'template_xwvinyi' },
    valuation: { lead: 'template_p5rtsi8', user: 'template_8h3fkqu' },
    buyer:     { lead: 'template_s7ggyxb', user: 'template_9jgb96g' },
    // Guide request page (/get/): "Here's your guide" auto-reply, same lead alert as contact
    guide:     { lead: 'template_9y2zh4b', user: 'template_5vceppm' }
  };

  function initEmailJS(){
    if (typeof emailjs !== 'undefined') {
      try { emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY }); } catch(e){}
    }
  }

  // ── Chips ──
  function wireChips(form){
    var chips = form.querySelectorAll('.amre-chip');
    var hidden = form.querySelector('[name="inquiry_type"]');
    if (!chips.length || !hidden) return;
    var selected = null;
    chips.forEach(function(chip){
      chip.addEventListener('click', function(){
        var v = this.dataset.value;
        if (selected === v) {
          selected = null;
          hidden.value = '';
          chips.forEach(function(c){ c.setAttribute('aria-pressed','false'); c.classList.remove('is-selected'); });
        } else {
          selected = v;
          hidden.value = v;
          chips.forEach(function(c){
            var match = c.dataset.value === v;
            c.setAttribute('aria-pressed', match ? 'true' : 'false');
            c.classList.toggle('is-selected', match);
          });
        }
      });
    });
  }

  // ── Build templateParams ──
  function buildParams(form){
    var data = {};
    Array.prototype.forEach.call(form.elements, function(el){
      if (!el.name) return;
      if (el.type === 'checkbox') {
        data[el.name] = el.checked ? 'Yes' : 'No';
      } else {
        data[el.name] = (el.value || '').trim();
      }
    });

    var fname = data.first_name || '';
    var lname = data.last_name  || '';
    var email = data.email      || '';
    var msg   = data.message    || data.notes || '';

    return {
      to_name:       fname,
      to_email:      email,
      full_name:     (fname + (lname ? ' ' + lname : '')).trim(),
      first_name:    fname,
      last_name:     lname,
      email:         email,
      phone:         data.phone || 'Not provided',
      message:       msg || 'No message provided',
      // Customer-facing echo of what the visitor typed. NEVER touched by
      // consent.js, which appends the consent audit trail to `message` only.
      // Auto-reply templates must use {{user_message}}, never {{message}}.
      user_message:  msg || 'You didn’t include a message — no problem, I’ll follow up with a few questions.',
      notes:         data.notes || '',
      guide_name:    data.guide_name || '',
      guide_url:     data.guide_url || '',
      inquiry_type:  data.inquiry_type || 'Not specified',
      address:       data.address || '',
      property_type: data.property_type || '',
      timeline:      data.timeline || '',
      price_range:   data.price_range || '',
      bedrooms:      data.bedrooms || '',
      property:      form.dataset.property || '',
      optin:         data.optin || 'No',
      source:        form.dataset.source || (window.location.host + window.location.pathname),
      reply_to:      email
    };
  }

  // ── Validation ──
  function validate(form){
    var fname   = form.querySelector('[name="first_name"]');
    var email   = form.querySelector('[name="email"]');
    var address = form.querySelector('[name="address"]');
    var optin   = form.querySelector('[name="optin"]');

    if (fname && !fname.value.trim())                                 { alert('Please enter your first name.'); fname.focus(); return false; }
    if (email && (!email.value.trim() || !email.value.includes('@'))) { alert('Please enter a valid email address.'); email.focus(); return false; }
    if (address && address.required && !address.value.trim())         { alert('Please enter the property address.'); address.focus(); return false; }
    if (optin && !optin.checked)                                      { alert('Please agree to the contact terms to continue.'); return false; }
    return true;
  }

  // ── Spam traps ──
  // 1. Honeypot: a text input people never see or reach. Bots fill it.
  // 2. Time trap: submitted under 3 seconds after the form was wired.
  // 3. Content: two or more links in the message / notes.
  // A trapped submission is shown the normal success state, but it is never
  // sent to EmailJS or MailerLite and never counted as a lead.
  var HP_NAME     = 'amre_ref_note';   // neutral name: browsers do not autofill it
  var MIN_FILL_MS = 3000;
  var MAX_LINKS   = 1;                 // 2 or more links in the message = spam
  var LINK_RE     = /(?:https?:\/\/|www\.)[^\s<>"']+/gi;
  var hpSeq = 0;

  function addHoneypot(form){
    if (form.querySelector('[data-amre-hp]')) return;
    var id = 'amre-hp-' + (++hpSeq);
    var wrap = document.createElement('div');
    wrap.setAttribute('data-amre-hp', '');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.style.cssText = 'position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden';
    wrap.innerHTML =
      '<label for="' + id + '">Leave this field empty</label>' +
      '<input type="text" id="' + id + '" name="' + HP_NAME + '" tabindex="-1" autocomplete="off" aria-hidden="true" value="">';
    form.appendChild(wrap);
  }

  function countLinks(text){
    var m = (text || '').match(LINK_RE);
    return m ? m.length : 0;
  }

  // Returns '' for a real submission, or the name of the trap it tripped.
  function spamReason(form, renderedAt){
    var hp = form.querySelector('[name="' + HP_NAME + '"]');
    if (hp && (hp.value || '').trim() !== '') return 'honeypot';
    if ((Date.now() - renderedAt) < MIN_FILL_MS) return 'too_fast';
    var links = 0;
    ['message', 'notes'].forEach(function(n){
      var el = form.querySelector('[name="' + n + '"]');
      if (el) links += countLinks(el.value);
    });
    if (links > MAX_LINKS) return 'links';
    return '';
  }

  // ── Submit ──
  function wireSubmit(form){
    // Never wire the same form twice (a second copy of this script on the page
    // would otherwise double every send and every lead_submit).
    if (form.getAttribute('data-amre-wired') === '1') return;

    var type = form.dataset.formType || 'contact';
    var tpl  = TEMPLATES[type];
    if (!tpl) { console.error('AMRE form: unknown type "' + type + '"'); return; }

    var btn       = form.querySelector('.amre-submit');
    var btnText   = btn ? btn.querySelector('.amre-btn-text') : null;
    var errorEl   = form.querySelector('.amre-error');
    var successEl = form.parentElement && form.parentElement.querySelector('.amre-success');

    form.setAttribute('data-amre-wired', '1');
    addHoneypot(form);
    var renderedAt = Date.now();   // time trap starts when the form is wired
    var sending = false;           // a send is in flight
    var finished = false;          // success state already shown

    function showSuccess(){
      form.style.display = 'none';
      if (successEl) {
        successEl.classList.add('is-visible');
        try {
          var rect = successEl.getBoundingClientRect();
          window.scrollTo({ top: window.scrollY + rect.top - 100, behavior: 'smooth' });
        } catch(_){}
      }
    }

    form.addEventListener('submit', function(e){
      e.preventDefault();
      if (sending || finished) return;
      if (!validate(form)) return;

      // Spam: look like a normal success, send nothing, count nothing.
      var trap = spamReason(form, renderedAt);
      if (trap) {
        finished = true;
        if (btn) btn.disabled = true;
        if (btnText) btnText.textContent = 'Sending…';
        if (errorEl) errorEl.classList.remove('is-visible');
        // Not a lead. A separate event so blocked spam can be counted, never lead_submit.
        try {
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({
            event: 'form_spam_blocked',
            form_type: type,
            form_source: form.dataset.source || '',
            spam_trap: trap
          });
        } catch(_){}
        setTimeout(showSuccess, 900);
        return;
      }

      sending = true;
      btn.disabled = true;
      if (btnText) {
        if (!btnText.dataset.original) btnText.dataset.original = btnText.textContent;
        btnText.textContent = 'Sending…';
      }
      if (errorEl) errorEl.classList.remove('is-visible');

      var params = buildParams(form);

      // Listing pages: prepend property context to message body
      if (form.dataset.property && type === 'contact') {
        var orig = (params.message === 'No message provided') ? '(no additional message)' : params.message;
        params.message = 'Inquiry about: ' + form.dataset.property + '\n\n' + orig;
      }

      if (typeof emailjs === 'undefined') {
        console.error('AMRE form: EmailJS SDK not loaded');
        if (errorEl) errorEl.classList.add('is-visible');
        sending = false;
        btn.disabled = false;
        if (btnText && btnText.dataset.original) btnText.textContent = btnText.dataset.original;
        return;
      }

      // Forms with data-ml-form="<MailerLite form id>" also subscribe the visitor to
      // AMRE MailerLite (account 2758902). Runs alongside EmailJS; never blocks the lead.
      mailerliteSubscribe(form);

      // User auto-reply, then internal lead notification
      emailjs.send(EMAILJS_SERVICE_ID, tpl.user, params)
        .then(function(){ return emailjs.send(EMAILJS_SERVICE_ID, tpl.lead, params); })
        .then(function(){
          // Both EmailJS sends resolved: this is a real lead. The `finished` flag
          // keeps lead_submit to exactly one push per form.
          if (finished) return;
          finished = true;
          sending = false;
          showSuccess();
          // ── Analytics: push lead_submit to dataLayer. GTM (GTM-TM5NWVRD) is now
          //    installed site-wide and its "Lead Submit" trigger (Custom Event,
          //    event name lead_submit) fans this out to GA4, Google Ads conversion,
          //    and Meta Pixel -- no direct gtag() call needed here anymore. ──
          var leadValue = (type === 'valuation') ? 1500 : (type === 'buyer') ? 750 : 500;
          var leadSource = params.source || form.dataset.source || '';
          try {
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({
              event: 'lead_submit',
              form_type: type,
              form_source: leadSource,
              lead_value: leadValue,
              currency: 'USD'
            });
          } catch(_){}
        })
        .catch(function(err){
          console.error('AMRE form: EmailJS error', err);
          sending = false;
          btn.disabled = false;
          if (btnText && btnText.dataset.original) btnText.textContent = btnText.dataset.original;
          if (errorEl) errorEl.classList.add('is-visible');
        });
    });
  }

  function mailerliteSubscribe(form){
    var id = form.dataset.mlForm;
    if (!id || typeof fetch === 'undefined' || typeof URLSearchParams === 'undefined') return;
    function v(n){ var el = form.querySelector('[name="' + n + '"]'); return el ? (el.value || '').trim() : ''; }
    var email = v('email');
    if (!email) return;
    var body = new URLSearchParams();
    body.append('fields[email]', email);
    if (v('first_name')) body.append('fields[name]', v('first_name'));
    if (v('last_name'))  body.append('fields[last_name]', v('last_name'));
    if (v('phone'))      body.append('fields[phone]', v('phone'));
    body.append('ml-submit', '1');
    body.append('anticsrf', 'true');
    fetch('https://assets.mailerlite.com/jsonp/2758902/forms/' + encodeURIComponent(id) + '/subscribe', { method: 'POST', body: body })
      .then(function(r){ return r.json(); })
      .then(function(j){ if (!j || j.success === false) console.warn('AMRE form: MailerLite rejected', j); })
      .catch(function(e){ console.warn('AMRE form: MailerLite error', e); });
  }

  function init(){
    initEmailJS();
    document.querySelectorAll('[data-amre-form]').forEach(function(form){
      wireChips(form);
      wireSubmit(form);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
