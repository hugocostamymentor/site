(function(){
  'use strict';
  var GALS = window.GALERIAS || {};

  function lineHeight(el){ var cs=getComputedStyle(el); var lh=parseFloat(cs.lineHeight); return isNaN(lh)?parseFloat(cs.fontSize)*1.5:lh; }

  function setupClamp(box){
    var lines = parseInt(box.getAttribute('data-lines')||'4',10);
    var btn = box.nextElementSibling;
    if(!btn || !btn.classList.contains('more')) return;
    box.style.setProperty('--lines', lines);
    box.classList.add('is-clamped');
    var body = box.querySelector('.clamp-body');
    var lh = lineHeight(body);
    var full = body.scrollHeight;
    if (full > lh*lines + 2){
      btn.hidden = false;
    } else {
      box.classList.remove('is-clamped');
      btn.hidden = true;
    }
    btn.setAttribute('aria-expanded','false');
  }
  function refreshClamps(root){
    (root||document).querySelectorAll('.clamp').forEach(function(b){
      if (b.offsetParent===null && b.getClientRects().length===0) return;
      var btn=b.nextElementSibling;
      if (btn && btn.classList.contains('open')) return;
      setupClamp(b);
    });
  }
  document.addEventListener('click', function(e){
    var btn = e.target.closest('.more');
    if(!btn) return;
    var box = btn.previousElementSibling;
    var open = btn.classList.toggle('open');
    box.classList.toggle('is-clamped', !open);
    btn.querySelector('span').textContent = open ? 'Mostrar menos' : 'Mostrar mais';
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // collapsibles
  document.addEventListener('click', function(e){
    var h = e.target.closest('.coll-head');
    if(!h) return;
    var c = h.parentElement;
    var open = c.classList.toggle('open');
    h.setAttribute('aria-expanded', open ? 'true' : 'false');
    h.nextElementSibling.hidden = !open;
    if (open) refreshClamps(c);
  });

  // product details
  var products = document.querySelector('.products');
  var savedScroll = 0;
  function showDetail(i, push){
    if(!products) return;
    var d = products.querySelector('[data-detail="'+i+'"]');
    if(!d) return;
    if (!products.classList.contains('showing')) savedScroll = window.scrollY;
    products.querySelector('.list-view').hidden = true;
    products.querySelectorAll('.detail').forEach(function(x){ x.hidden = true; });
    d.hidden = false;
    products.classList.add('showing');
    var top = products.getBoundingClientRect().top + window.scrollY - 12;
    window.scrollTo(0, Math.max(0, top));
    refreshClamps(d);
    if (push) history.pushState({produto:i}, '', '#produto-'+(i+1));
  }
  function showList(restore){
    if(!products) return;
    products.querySelectorAll('.detail').forEach(function(x){ x.hidden = true; });
    products.querySelector('.list-view').hidden = false;
    products.classList.remove('showing');
    if (restore) window.scrollTo(0, savedScroll);
  }
  document.addEventListener('click', function(e){
    var p = e.target.closest('.pitem');
    if(p){ showDetail(parseInt(p.getAttribute('data-open'),10), true); return; }
    var b = e.target.closest('.detail .back');
    if(b){
      if (history.state && history.state.produto !== undefined) history.back();
      else { showList(true); if (location.hash) history.replaceState(null,'',location.pathname+location.search); }
    }
  });
  window.addEventListener('popstate', function(){
    var m = /^#produto-(\d+)$/.exec(location.hash);
    if (m) showDetail(parseInt(m[1],10)-1, false);
    else if (products && products.classList.contains('showing')) showList(true);
  });

  // lightbox
  var lb = document.getElementById('lightbox');
  var cur = {items:[], i:0};
  function renderLb(){
    var it = cur.items[cur.i];
    if(!it) return;
    var img = lb.querySelector('.lb-stage img');
    img.src = it.src; img.alt = it.title || '';
    lb.querySelector('.lb-count').textContent = (cur.i+1) + ' / ' + cur.items.length;
    lb.querySelector('.lb-caption').textContent = it.title || '';
  }
  function openLb(items, i){
    if(!lb || !items || !items.length) return;
    cur.items = items; cur.i = i;
    renderLb();
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lb.querySelector('.lb-close').focus();
  }
  function closeLb(){ if(!lb) return; lb.hidden = true; document.body.style.overflow=''; }
  function step(n){ if(!cur.items.length) return; cur.i = (cur.i + n + cur.items.length) % cur.items.length; renderLb(); }
  document.addEventListener('click', function(e){
    var g = e.target.closest('.gitem');
    if(g){
      var gal = g.closest('[data-gallery]');
      openLb(GALS[gal.getAttribute('data-gallery')], parseInt(g.getAttribute('data-index'),10));
      return;
    }
    if(!lb || lb.hidden) return;
    if(e.target.closest('.lb-close')) closeLb();
    else if(e.target.closest('.lb-prev')) step(-1);
    else if(e.target.closest('.lb-next')) step(1);
  });
  document.addEventListener('keydown', function(e){
    if(!lb || lb.hidden) return;
    if(e.key==='Escape') closeLb();
    else if(e.key==='ArrowLeft') step(-1);
    else if(e.key==='ArrowRight') step(1);
  });
  if(lb){
    var sx=null, sy=null;
    lb.addEventListener('touchstart', function(e){ sx=e.touches[0].clientX; sy=e.touches[0].clientY; }, {passive:true});
    lb.addEventListener('touchend', function(e){
      if(sx===null) return;
      var dx=e.changedTouches[0].clientX - sx, dy=e.changedTouches[0].clientY - sy;
      if(Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
      sx=null;
    }, {passive:true});
  }

  document.querySelectorAll('.poster-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var box = btn.parentElement;
      var v = box.querySelector('video');
      box.classList.add('playing');
      if (v) { var pr = v.play(); if (pr && pr.catch) pr.catch(function(){}); }
    });
  });

  function init(){
    refreshClamps(document);
    var m = /^#produto-(\d+)$/.exec(location.hash);
    if (m && products) showDetail(parseInt(m[1],10)-1, false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('load', function(){ refreshClamps(document); });
  var rt; window.addEventListener('resize', function(){ clearTimeout(rt); rt=setTimeout(function(){ refreshClamps(document); }, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ refreshClamps(document); });
})();
