/* zunno.digital/dentistas e /construtoras: campo → WhatsApp com mensagem pronta, "Não tenho Instagram", faixa BF por data, barra fixa no celular. */
(function () {
  var d = document, b = d.body;
  var zap = b.getAttribute('data-zap'), seg = b.getAttribute('data-seg');
  var msg = b.getAttribute('data-msg'), vazia = b.getAttribute('data-msg-vazia');
  function evento(nome, extra) { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: nome, segmento: seg }, extra || {})); } catch (e) {} }
  evento('pagina_vista');
  // Black Friday: faixa no topo e preço de R$ 530 no lugar do R$ 890, de 26 a 30/11/2026 (horário de Brasília).
  // A diretoria pediu para ligar já em 26/11. Em 01/12 volta sozinho para o preço normal.
  var agora = Date.now(), ini = Date.parse('2026-11-26T00:00:00-03:00'), fim = Date.parse('2026-12-01T00:00:00-03:00');
  var bf = agora >= ini && agora < fim;
  if (bf) {
    d.querySelectorAll('[data-bf]').forEach(function (el) { el.hidden = false; });
    d.querySelectorAll('[data-sem-bf]').forEach(function (el) { el.hidden = true; });
  }
  // campos
  d.querySelectorAll('[data-campo]').forEach(function (f) {
    var inp = f.querySelector('input'), rot = f.querySelector('[data-rot]'), sem = f.querySelector('[data-sem-ig]');
    var local = f.closest('.hero') ? 'hero' : f.closest('#oferta') ? 'oferta' : 'final';
    inp.addEventListener('focus', function () { evento('campo_clique', { local: local }); });
    sem.addEventListener('click', function () {
      var on = !sem.classList.contains('on'); sem.classList.toggle('on', on);
      rot.textContent = on ? inp.getAttribute('data-rot-sem') : '@ do Instagram';
      inp.placeholder = on ? inp.getAttribute('data-ph-sem') : inp.getAttribute('data-ph');
      inp.focus(); evento('sem_instagram_clique', { local: local });
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = (inp.value || '').trim();
      if (v && !sem.classList.contains('on') && v.charAt(0) !== '@' && v.indexOf('.') < 0 && v.indexOf(' ') < 0) v = '@' + v;
      var t = v ? msg.replace('{campo}', v) : vazia;
      evento('cta_clique', { local: local, campo_preenchido: !!v, bf_ativa: bf });
      window.open('https://wa.me/' + zap + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
      evento('whatsapp_aberto', { local: local });
    });
  });
  // botões que levam ao campo mais próximo
  function campoMaisPerto() {
    var cs = Array.prototype.slice.call(d.querySelectorAll('[data-campo] input')), y = scrollY + innerHeight / 2, melhor = cs[0], dist = 1e9;
    cs.forEach(function (c) { var r = c.getBoundingClientRect(), cy = r.top + scrollY; if (Math.abs(cy - y) < dist) { dist = Math.abs(cy - y); melhor = c; } });
    return melhor;
  }
  d.querySelectorAll('[data-ir-campo]').forEach(function (bt) {
    bt.addEventListener('click', function (e) {
      e.preventDefault();
      var alvo = bt.closest('.hero') ? d.getElementById('campo-hero') : (bt.closest('#exemplo') ? d.getElementById('campo-oferta') : campoMaisPerto());
      alvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { alvo.focus({ preventScroll: true }); }, 450);
      evento('cta_clique', { local: bt.closest('.fixa') ? 'barra' : (bt.closest('.hero') ? 'topo' : 'galeria') });
    });
  });
  // barra fixa: aparece depois do hero e some quando um campo está na tela
  var fixa = d.querySelector('[data-fixa]');
  if (fixa && 'IntersectionObserver' in window) {
    var vis = new Set(), heroFora = false;
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); }); fixa.classList.toggle('on', heroFora && vis.size === 0); });
    d.querySelectorAll('[data-campo]').forEach(function (c) { o.observe(c); });
    var oh = new IntersectionObserver(function (es) { heroFora = !es[0].isIntersecting; fixa.classList.toggle('on', heroFora && vis.size === 0); });
    oh.observe(d.getElementById('campo-hero'));
  }
  // rolagem e perguntas
  var marcas = [25, 50, 75, 90], feitas = {};
  addEventListener('scroll', function () { var p = 100 * (scrollY + innerHeight) / d.documentElement.scrollHeight; marcas.forEach(function (m) { if (p >= m && !feitas[m]) { feitas[m] = 1; evento('rolagem_' + m); } }); }, { passive: true });
  d.querySelectorAll('.faq details').forEach(function (x, i) { x.addEventListener('toggle', function () { if (x.open) evento('faq_aberto', { pergunta: i + 1 }); }); });
})();
