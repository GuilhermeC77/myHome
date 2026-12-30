"use strict";

const ETAPAS_DEMO = [
  "O solicitante preenche o formulário, e os campos são validados antes do envio.",
  "O gestor recebe a tarefa com prazo definido, e a decisão fica registrada.",
  "Com a aprovação, o Fluig envia os dados ao ERP, sem nova digitação.",
  "O solicitante é notificado, e o histórico completo fica disponível para consulta.",
];

/** Abre e fecha o menu em telas pequenas. */
function iniciarMenu() {
  const botao = document.querySelector(".menu");
  const navegacao = document.querySelector(".navegacao");

  const estaAberto = () => botao.getAttribute("aria-expanded") === "true";
  const definirAberto = (aberto) => {
    botao.setAttribute("aria-expanded", String(aberto));
    navegacao.classList.toggle("navegacao--aberta", aberto);
  };

  botao.addEventListener("click", () => definirAberto(!estaAberto()));

  navegacao.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) definirAberto(false);
  });

  document.addEventListener("click", (evento) => {
    if (!evento.target.closest(".topo")) definirAberto(false);
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key !== "Escape" || !estaAberto()) return;
    definirAberto(false);
    botao.focus();
  });
}

/** Marca no menu a seção que está na tela. */
function destacarSecaoAtual() {
  const links = new Map(
    [...document.querySelectorAll('.navegacao a[href^="#"]')].map((link) => [
      link.hash.slice(1),
      link,
    ]),
  );

  const observador = new IntersectionObserver(
    (entradas) => {
      for (const { target, isIntersecting } of entradas) {
        const link = links.get(target.id);
        if (isIntersecting) link?.setAttribute("aria-current", "true");
        else link?.removeAttribute("aria-current");
      }
    },
    { rootMargin: "-45% 0px -54% 0px" },
  );

  document.querySelectorAll("main section[id]").forEach((secao) => observador.observe(secao));
}

/** Percorre as etapas do exemplo de processo no Fluig. */
function iniciarDemo() {
  const demo = document.querySelector(".demo");
  const etapas = [...demo.querySelectorAll(".demo__etapas li")];
  const descricao = demo.querySelector(".demo__descricao");
  const botao = demo.querySelector("button");
  let atual = 0;

  const mostrarEtapa = (indice) => {
    atual = indice;
    etapas.forEach((etapa, posicao) => {
      etapa.classList.toggle("concluida", posicao < atual);
      if (posicao === atual) etapa.setAttribute("aria-current", "step");
      else etapa.removeAttribute("aria-current");
    });
    descricao.textContent = ETAPAS_DEMO[atual];
    botao.textContent = atual === etapas.length - 1 ? "Reiniciar exemplo" : "Avançar etapa";
  };

  botao.addEventListener("click", () => mostrarEtapa((atual + 1) % etapas.length));
}

/**
 * Abre o WhatsApp com a mensagem escrita.
 * O envio nativo do formulário trocaria os espaços por "+", por isso o endereço é montado aqui.
 */
function iniciarConversa() {
  const formulario = document.querySelector(".conversa");

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const mensagem = encodeURIComponent(formulario.elements.text.value.trim());
    window.open(`${formulario.action}?text=${mensagem}`, "_blank", "noopener");
  });
}

/** Copia o e-mail e informa o resultado. */
function iniciarCopia() {
  const botao = document.querySelector(".copiar");
  const aviso = document.querySelector(".contato__aviso");

  botao.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(botao.dataset.copiar);
      aviso.textContent = "E-mail copiado.";
    } catch {
      aviso.textContent = "Não foi possível copiar. Selecione o endereço de e-mail.";
    }
  });
}

/** Faz os blocos abaixo da primeira tela surgirem durante a rolagem. */
function animarEntrada() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const observador = new IntersectionObserver(
    (entradas) => {
      for (const { target, isIntersecting } of entradas) {
        if (!isIntersecting) continue;
        target.classList.remove("oculto");
        observador.unobserve(target);
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );

  document
    .querySelectorAll(".faixa h2, .demo, .especialidade, .caso, .projetos li, .fluxo, .empresa, .cursos")
    .forEach((bloco) => {
      if (bloco.getBoundingClientRect().top < innerHeight) return;
      bloco.classList.add("surge", "oculto");
      observador.observe(bloco);
    });
}

iniciarMenu();
destacarSecaoAtual();
iniciarDemo();
iniciarConversa();
iniciarCopia();
animarEntrada();
