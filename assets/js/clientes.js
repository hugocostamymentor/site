(function () {
  "use strict";
  var WORKER = "https://mymentor-acesso.hugocostacelular.workers.dev";
  var APPS_URL = "https://hugocostamymentor.github.io";
  var K = { token: "mm_site_token", dev: "mm_site_device_id", ok: "mm_site_ultimo_ok", nome: "mm_site_nome", bloqueado: "mm_site_bloqueado" };
  var GRACA = 7 * 24 * 3600 * 1000;
  var apps = [
    { nome: "My Mentor", icone: "mymentor", caminho: "/app/", manual: "/manuais/Manual_App_My_Mentor.pdf", desc: "Aqui eu reúno os testes, guias, áudios e vídeos que preparei para você. É por este aplicativo que eu sugiro começar." },
    { nome: "Diário Emocional", icone: "diario", caminho: "/diario-emocional-jyhe/", manual: "/manuais/Manual_Diario_Emocional.pdf", desc: "Use para registrar o que você sente e o que aconteceu ao longo do dia. Assim, fica mais fácil perceber o que se repete." },
    { nome: "Carteira", icone: "carteira", caminho: "/r/7866f0dd/", manual: "/manuais/Manual_Carteira_My_Mentor.pdf", desc: "Anote suas entradas, despesas, contas e compras no cartão. Preparei este aplicativo para você acompanhar como está organizando seu dinheiro." },
    { nome: "Tempo da Tarefa", icone: "tempo", caminho: "/tempo-tarefa-48cm/", manual: "/tempo-tarefa-48cm/Manual_Tempo_da_Tarefa.pdf", desc: "Cronometre o tempo que você dedica a cada tarefa e consulte seu histórico. Eu sugiro usá-lo quando quiser saber para onde vai o seu tempo." },
    { nome: "Planos em Ramos", icone: "planos", caminho: "/planos-ramos-8hvy/", manual: "/manuais/Manual_Planos_em_Ramos.pdf", desc: "Divida um plano em etapas menores, como os ramos de uma árvore. Depois, escolha o que fazer em cada dia e acompanhe seu progresso." },
    { nome: "Álbum da Vida", icone: "album", caminho: "/album-vida-q7vn/", manual: "/manuais/Manual_Album_da_Vida.pdf", desc: "Guarde os momentos que você quer lembrar, com fotos e figurinhas, e acompanhe suas metas do mês e do ano. Na retrospectiva, você revê o que viveu e as metas que cumpriu." }
  ];
  function $(id) { return document.getElementById(id); }
  var memoria = {};
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return memoria[k] || null; } }
  function set(k, v) {
    try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }
    catch (e) { if (v === null) delete memoria[k]; else memoria[k] = v; }
  }
  function mostrar(id) {
    ["cl-carregando", "cl-entrada", "cl-problema", "cl-lista"].forEach(function (s) { $(s).hidden = s !== id; });
    if (id !== "cl-lista") $("cl-cards").replaceChildren();
  }
  function dispositivo() {
    var d = get(K.dev);
    if (!d) {
      var b = crypto.getRandomValues(new Uint8Array(16));
      d = Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      set(K.dev, d);
    }
    return d;
  }
  async function post(rota, corpo) {
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, 8000);
    try {
      var r = await fetch(WORKER + rota, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo), cache: "no-store", signal: ctl.signal });
      var j = await r.json();
      if (r.status >= 500) throw new Error("Servidor indisponível");
      return j;
    } finally { clearTimeout(timer); }
  }
  var ua = navigator.userAgent || "";
  var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var seq = 0;

  function guardar(t, nome) {
    set(K.token, t); set(K.ok, String(Date.now())); set(K.bloqueado, null);
    if (nome) set(K.nome, nome);
  }
  function limpar() {
    [K.token, K.ok, K.nome, K.bloqueado].forEach(function (k) { set(k, null); });
  }
  function problema(titulo, msg) {
    $("cl-problema-titulo").textContent = titulo;
    $("cl-problema-msg").textContent = msg;
    mostrar("cl-problema");
  }
  function endereco(a, t) {
    return APPS_URL + a.caminho + "?instalar=1&cliente=1#mm_t=" + encodeURIComponent(t);
  }
  function render(offline) {
    var t = get(K.token);
    if (!t) { mostrar("cl-entrada"); return; }
    var nome = get(K.nome) || "";
    var primeiro = nome.trim().split(/\s+/)[0];
    $("cl-saudacao").textContent = (primeiro ? "Olá, " + primeiro + ". " : "Olá. ") + "Escolha os aplicativos que você quer ter no celular.";
    $("cl-dica").textContent = ios
      ? "Toque em “Salvar na tela inicial” e siga as instruções do Safari. Depois de salvar, abra pelo ícone, sem precisar digitar o código."
      : "Toque em “Salvar na tela inicial” para instalar o aplicativo. Depois de salvar, abra pelo ícone, sem precisar digitar o código.";
    $("cl-offline").hidden = !offline;
    var lista = $("cl-cards"); lista.replaceChildren();
    apps.forEach(function (a, i) {
      var card = document.createElement("article");
      card.className = "cl-card" + (i === 0 ? " cl-destaque" : "");
      var head = document.createElement("div"); head.className = "cl-card-head";
      var img = document.createElement("img"); img.src = "/assets/img/clientes/" + a.icone + ".png"; img.alt = ""; img.width = i === 0 ? 96 : 52; img.height = img.width;
      var titulos = document.createElement("div");
      if (i === 0) {
        var label = document.createElement("p"); label.className = "cl-principal"; label.textContent = "Aplicativo principal"; titulos.appendChild(label);
      }
      var h = document.createElement("h2"); h.textContent = a.nome; titulos.appendChild(h);
      head.appendChild(img); head.appendChild(titulos);
      var desc = document.createElement("p"); desc.className = "cl-desc"; desc.textContent = a.desc;
      var acoes = document.createElement("div"); acoes.className = "cl-acoes";
      var b = document.createElement("button"); b.type = "button"; b.className = "btn cl-btn"; b.textContent = "Salvar na tela inicial";
      b.setAttribute("aria-label", "Salvar " + a.nome + " na tela inicial");
      b.addEventListener("click", async function () {
        b.disabled = true;
        var atual = get(K.token);
        try {
          if (!atual) { mostrar("cl-entrada"); return; }
          var c;
          try { c = await post("/check", { token: atual }); } catch (e) { c = null; }
          if (get(K.token) !== atual) return;
          if (c && c.valido === false) { aplicarRecusa(c, atual); return; }
          if (!c || c.valido !== true) {
            $("cl-offline").textContent = "Não consegui confirmar seu acesso. Confira a internet e tente novamente.";
            $("cl-offline").hidden = false;
            $("cl-offline").scrollIntoView({ block: "center" });
            return;
          }
          guardar(atual, c.nome);
          window.location.assign(endereco(a, atual));
        } finally { b.disabled = false; }
      });
      var manual = document.createElement("a");
      manual.className = "cl-manual"; manual.href = APPS_URL + a.manual;
      manual.target = "_blank"; manual.rel = "noopener noreferrer";
      manual.textContent = "Ler o manual";
      manual.setAttribute("aria-label", "Ler o manual de " + a.nome);
      acoes.appendChild(b); acoes.appendChild(manual);
      card.appendChild(head); card.appendChild(desc); card.appendChild(acoes);
      lista.appendChild(card);
    });
    mostrar("cl-lista");
  }
  function aplicarRecusa(c, t) {
    if (c.bloqueado) {
      set(K.bloqueado, "1"); set(K.ok, null);
      problema("Acesso bloqueado", c.motivo || "Seu acesso foi bloqueado. Fale conosco pelo WhatsApp.");
    } else if (c.valido === false && c.motivo && /bloqueado/i.test(c.motivo)) {
      set(K.bloqueado, "1"); set(K.ok, null);
      problema("Acesso bloqueado", c.motivo);
    } else {
      limpar();
      $("cl-erro").textContent = c.motivo || "Acesso inválido.";
      mostrar("cl-entrada");
    }
  }
  async function verificar() {
    var t = get(K.token), n = ++seq;
    if (!t) { mostrar("cl-entrada"); return; }
    var c = null;
    try { c = await post("/check", { token: t }); } catch (e) {}
    if (n !== seq || get(K.token) !== t) return;
    if (c && c.valido === true) {
      guardar(t, c.nome);
      if ($("cl-lista").hidden) render(false);
      else $("cl-offline").hidden = true;
    } else if (c && c.valido === false) aplicarRecusa(c, t);
    else if (get(K.bloqueado) === "1") problema("Acesso bloqueado", "Seu acesso foi bloqueado. Fale conosco pelo WhatsApp.");
    else if (Date.now() - parseInt(get(K.ok) || "0", 10) < GRACA) {
      if ($("cl-lista").hidden) render(true);
      else $("cl-offline").hidden = false;
    } else problema("Conecte-se à internet", "Não consegui confirmar seu acesso. Confira a conexão e tente novamente.");
  }

  $("cl-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var b = $("cl-enviar");
    if (b.disabled) return;
    var v = $("cl-codigo").value.trim();
    $("cl-erro").textContent = "";
    if (!v) { $("cl-erro").textContent = "Digite o código que eu te enviei."; return; }
    try {
      localStorage.setItem("mm_site_teste", "1"); localStorage.removeItem("mm_site_teste");
    } catch (err) {
      $("cl-erro").textContent = "Este navegador não permite salvar seu acesso. Abra esta página fora da navegação anônima.";
      return;
    }
    b.disabled = true; b.textContent = "Conferindo...";
    try {
      var r = await post("/redeem", { code: v, deviceId: dispositivo() });
      if (!r || !r.ok || !r.token) throw { mensagem: (r && r.erro) || "Não foi possível validar o código." };
      seq++; guardar(r.token, r.nome);
      $("cl-codigo").value = "";
      render(false);
    } catch (err) {
      $("cl-erro").textContent = err && err.mensagem ? err.mensagem : "Sem conexão. Confira a internet e tente novamente.";
    } finally { b.disabled = false; b.textContent = "Entrar"; }
  });
  $("cl-repetir").addEventListener("click", verificar);
  Array.prototype.forEach.call(document.querySelectorAll("[data-sair]"), function (b) {
    b.addEventListener("click", function () {
      seq++; limpar();
      $("cl-codigo").value = ""; $("cl-erro").textContent = "";
      mostrar("cl-entrada");
    });
  });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && get(K.token)) verificar(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) verificar(); });
  window.addEventListener("online", function () { if (get(K.token)) verificar(); });
  window.addEventListener("storage", function (e) { if (e.key === K.token) verificar(); });
  verificar();
})();
