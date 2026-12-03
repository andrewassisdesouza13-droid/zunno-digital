/* zunno.digital/links · bio com triagem: três portas, um passo cada, WhatsApp com mensagem pronta e registro no CRM. */
(function () {
  var d = document, b = d.body, zap = b.getAttribute('data-zap');
  var crmUrl = b.getAttribute('data-crm-url'), crmChave = b.getAttribute('data-crm-chave');
  function evento(nome, extra) { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: nome, pagina: 'bio' }, extra || {})); } catch (e) {} }
  // utm do link da bio (minúsculas, sem acento)
  var q = new URLSearchParams(location.search), utm = {};
  ['source', 'medium', 'campaign', 'content'].forEach(function (k) { var v = (q.get('utm_' + k) || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40); if (v) utm[k] = v; });
  evento('pagina_vista', { utm_content: utm.content || '' });

  // Registro no CRM: nunca segura o WhatsApp. Sem endereço configurado, não faz nada.
  function registrar(porta, campo) {
    if (!crmUrl || !crmChave) return;
    try {
      fetch(crmUrl + '/rest/v1/rpc/crm_bio_entrada', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json', apikey: crmChave, Authorization: 'Bearer ' + crmChave },
        body: JSON.stringify({ p_porta: porta, p_campo: campo, p_utm: utm })
      }).then(function (r) { evento(r.ok ? 'registro_crm_ok' : 'registro_crm_erro', { porta: porta }); })
        .catch(function () { evento('registro_crm_erro', { porta: porta }); });
    } catch (e) { evento('registro_crm_erro', { porta: porta }); }
  }

  var portas = Array.prototype.slice.call(d.querySelectorAll('.porta'));
  function abrir(p, on) {
    p.classList.toggle('on', on);
    p.querySelector('.cab').setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  portas.forEach(function (p) {
    var nome = p.getAttribute('data-porta'), cab = p.querySelector('.cab'), form = p.querySelector('form');
    var inp = form.querySelector('input:not(.mel)'), mel = form.querySelector('.mel');
    cab.addEventListener('click', function () {
      var on = !p.classList.contains('on');
      portas.forEach(function (o) { if (o !== p) abrir(o, false); });
      abrir(p, on);
      if (!on) return;
      evento('porta_aberta', { porta: nome });
      // depois que os outros fecham, traz o cartão para o alto da tela (o botão tem de aparecer sem rolar)
      setTimeout(function () {
        var y = p.getBoundingClientRect().top + scrollY - 16;
        scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }, 400);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = (inp.value || '').trim().replace(/\s+/g, ' ').slice(0, 120);
      var t = v ? p.getAttribute('data-msg').replace('{campo}', v) : p.getAttribute('data-msg-vazia');
      evento('cta_clique', { porta: nome, campo_preenchido: !!v });
      if (!mel.value) registrar(nome, v);
      // no toque, sem esperar nada: o navegador do Instagram barra janela aberta depois
      var url = 'https://wa.me/' + zap + '?text=' + encodeURIComponent(t);
      var w = window.open(url, '_blank', 'noopener');
      if (!w) location.href = url;
      evento('whatsapp_aberto', { porta: nome, campo_preenchido: !!v });
    });
  });

  d.querySelectorAll('[data-case]').forEach(function (a) { a.addEventListener('click', function () { evento('prova_clique', { site: a.getAttribute('data-case') }); }); });
  // carrossel dos sites: dedo no celular (nativo), mouse arrastando e setas no computador
  var tr = d.querySelector('.trilho');
  if (tr) {
    var x0 = 0, s0 = 0, puxando = false, andou = false;
    tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; puxando = true; andou = false; x0 = e.clientX; s0 = tr.scrollLeft; });
    addEventListener('pointermove', function (e) {
      if (!puxando) return;
      var dx = e.clientX - x0;
      if (!andou && Math.abs(dx) > 6) { andou = true; tr.classList.add('puxa'); }
      if (andou) tr.scrollLeft = s0 - dx;
    });
    addEventListener('pointerup', function () { if (!puxando) return; puxando = false; setTimeout(function () { tr.classList.remove('puxa'); }, 0); });
    tr.addEventListener('click', function (e) { if (andou) { e.preventDefault(); e.stopPropagation(); andou = false; } }, true);
    tr.addEventListener('dragstart', function (e) { e.preventDefault(); });
    var bts = d.querySelectorAll('[data-rolar]');
    function passo() { var t = tr.querySelector('.tela'); return t ? t.getBoundingClientRect().width + 12 : 240; }
    function estado() { var max = tr.scrollWidth - tr.clientWidth - 2; bts[0].disabled = tr.scrollLeft <= 2; bts[1].disabled = tr.scrollLeft >= max; }
    bts.forEach(function (bt) { bt.addEventListener('click', function () { tr.scrollBy({ left: passo() * Number(bt.getAttribute('data-rolar')), behavior: 'smooth' }); }); });
    tr.addEventListener('scroll', estado, { passive: true }); estado();
  }
  var dir = d.querySelector('[data-direto]');
  if (dir) dir.addEventListener('click', function () { evento('whatsapp_direto_clique'); registrar('direto', ''); });
})();
