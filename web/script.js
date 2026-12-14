console.log(`%c 
 _____          _              _           __     __         _    
|_   _|        | |            | |          \\ \\   / /        | |   
  | | _ __  ___| |_ __ _ _ __ | |_ ___      \\ \\_/ /__  _   _| |_  
  | || '_ \\/ __| __/ _\` | '_ \\| __/ _ \\      \\   / _ \\| | | | __| 
 _| || | | \\__ \\ || (_| | | | | ||  __/       | | (_) | |_| | |_  
 \\___/_| |_|___/\\__\\__,_|_| |_|\\__\\___|       |_|\\___/ \\__,_|\\__| 
`, 'color: rgb(64, 255, 0)');

console.log('%c📦 Versão: 3.0.0', 'color: #ffaa00; font-size: 14px;');
console.log('%c👨‍💻 Desenvolvido por: Gabriel Ramos Corrêa', 'color: #00ff00; font-size: 14px;');

async function selecionarPasta() {
    const path = await eel.selecionar_pasta()();
    if (path) {
        document.getElementById("pasta").value = path;
    }
}

let arquivoEdicao = "";
let duracaoEdicao = 0;
let cortesEdicao = [];
let inicioArraste = null;

async function selecionarArquivoEdicao() {
    try {
        const path = await eel.selecionar_arquivo_midia()();
        if (!path) return;

        const controles = document.getElementById("controlesRecorte");
        controles.style.display = "none";
        document.getElementById("arquivoEdicao").value = path;
        const informacoes = await eel.inspecionar_midia(path)();
        if (informacoes.erro) {
            arquivoEdicao = "";
            duracaoEdicao = 0;
            cortesEdicao = [];
            aviso(informacoes.erro);
            return;
        }

        arquivoEdicao = path;
        duracaoEdicao = Number(informacoes.duracao);
        cortesEdicao = [];
        document.getElementById("controlesRecorte").style.display = "block";
        document.getElementById("duracaoLinhaTempo").textContent = formatarTempo(duracaoEdicao);
        document.getElementById("inicioRecorte").max = duracaoEdicao;
        document.getElementById("fimRecorte").max = duracaoEdicao;
        gerarEscalaLinhaTempo();
        renderizarTrechos();
    } catch (err) {
        console.error("Erro ao carregar a mídia:", err);
        aviso("Não foi possível carregar as informações do arquivo.");
    }
}

function formatarTempo(segundos) {
    const tempo = Math.max(0, Number(segundos) || 0);
    const minutosTotais = Math.floor(tempo / 60);
    const horas = Math.floor(minutosTotais / 60);
    const minutos = minutosTotais % 60;
    const segundosInteiros = Math.floor(tempo % 60);
    const decimos = Math.floor((tempo - Math.floor(tempo)) * 10);
    const parteSegundos = `${String(segundosInteiros).padStart(2, "0")}.${decimos}`;

    if (horas > 0) {
        return `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}:${parteSegundos}`;
    }
    return `${String(minutos).padStart(2, "0")}:${parteSegundos}`;
}

function formatarMarcaEscala(segundos) {
    const tempoInteiro = Math.floor(segundos);
    const minutos = Math.floor(tempoInteiro / 60);
    const horas = Math.floor(minutos / 60);
    const segundosNaMarca = String(tempoInteiro % 60).padStart(2, "0");
    if (horas > 0) {
        return `${horas}:${String(minutos % 60).padStart(2, "0")}:${segundosNaMarca}`;
    }
    return `${minutos}:${segundosNaMarca}`;
}

function gerarEscalaLinhaTempo() {
    const marcas = document.getElementById("escalaLinhaTempo");
    const marcasTrilho = document.getElementById("marcasTrilho");
    marcas.replaceChildren();
    marcasTrilho.replaceChildren();

    const intervalo = duracaoEdicao <= 120 ? 10
        : duracaoEdicao <= 600 ? 30
            : duracaoEdicao <= 1800 ? 60
                : duracaoEdicao <= 7200 ? 300 : 600;
    const tempos = [];
    for (let tempo = 0; tempo < duracaoEdicao; tempo += intervalo) {
        tempos.push(tempo);
    }
    if (!tempos.length || duracaoEdicao - tempos[tempos.length - 1] > 0.05) {
        tempos.push(duracaoEdicao);
    } else {
        tempos[tempos.length - 1] = duracaoEdicao;
    }

    tempos.forEach((tempo, indice) => {
        const posicao = (tempo / duracaoEdicao) * 100;
        const rotulo = document.createElement("span");
        rotulo.className = "marca-escala";
        rotulo.textContent = formatarMarcaEscala(tempo);
        rotulo.style.left = `${posicao}%`;
        if (indice === 0) rotulo.classList.add("inicio");
        if (indice === tempos.length - 1) rotulo.classList.add("fim");
        marcas.appendChild(rotulo);

        const marca = document.createElement("div");
        marca.className = "marca-trilho";
        marca.style.left = `${posicao}%`;
        marcasTrilho.appendChild(marca);
    });
}

function adicionarTrecho(inicio, fim, ajustarExtremos = false) {
    inicio = Number(inicio);
    fim = Number(fim);
    if (ajustarExtremos) {
        inicio = Math.min(duracaoEdicao, Math.max(0, Math.round(inicio * 10) / 10));
        fim = Math.min(duracaoEdicao, Math.max(0, Math.round(fim * 10) / 10));
    } else {
        inicio = Math.round(inicio * 10) / 10;
        fim = Math.round(fim * 10) / 10;
    }
    if (!Number.isFinite(inicio) || !Number.isFinite(fim) ||
        inicio < 0 || fim <= inicio || fim > duracaoEdicao) {
        aviso(`Informe um intervalo válido entre 0 e ${formatarTempo(duracaoEdicao)}.`);
        return;
    }

    const cortesAnteriores = cortesEdicao;
    const ordenados = [...cortesAnteriores, { inicio, fim }]
        .sort((a, b) => a.inicio - b.inicio);
    cortesEdicao = [];
    ordenados.forEach(trecho => {
        const anterior = cortesEdicao[cortesEdicao.length - 1];
        if (anterior && trecho.inicio <= anterior.fim) {
            anterior.fim = Math.max(anterior.fim, trecho.fim);
        } else {
            cortesEdicao.push({ ...trecho });
        }
    });
    if (cortesEdicao.length === 1 &&
        cortesEdicao[0].inicio <= 0 && cortesEdicao[0].fim >= duracaoEdicao) {
        cortesEdicao = cortesAnteriores;
        aviso("Não é possível remover o arquivo inteiro; deixe ao menos um trecho.");
        renderizarTrechos();
        return;
    }
    renderizarTrechos();
}

function adicionarTrechoManual() {
    adicionarTrecho(
        document.getElementById("inicioRecorte").value,
        document.getElementById("fimRecorte").value
    );
}

function limparTrechos() {
    cortesEdicao = [];
    renderizarTrechos();
}

function renderizarTrechos() {
    const marcadores = document.getElementById("trechosMarcados");
    const lista = document.getElementById("listaTrechos");
    marcadores.replaceChildren();
    lista.replaceChildren();

    cortesEdicao.forEach((trecho, indice) => {
        const marcador = document.createElement("div");
        marcador.className = "marcador-trecho";
        marcador.style.left = `${(trecho.inicio / duracaoEdicao) * 100}%`;
        marcador.style.width = `${((trecho.fim - trecho.inicio) / duracaoEdicao) * 100}%`;
        marcadores.appendChild(marcador);

        const item = document.createElement("li");
        item.className = "item-trecho";
        const tempos = document.createElement("span");
        tempos.textContent = `${formatarTempo(trecho.inicio)} – ${formatarTempo(trecho.fim)}`;
        const remover = document.createElement("button");
        remover.type = "button";
        remover.textContent = "Remover";
        remover.setAttribute("aria-label", `Remover trecho ${indice + 1}`);
        remover.addEventListener("click", () => {
            cortesEdicao = cortesEdicao.filter((_, itemIndice) => itemIndice !== indice);
            renderizarTrechos();
        });
        item.append(tempos, remover);
        lista.appendChild(item);
    });

    const quantidade = cortesEdicao.length;
    document.getElementById("resumoLinhaTempo").textContent = quantidade
        ? `${formatarTempo(cortesEdicao[quantidade - 1].inicio)} – ${formatarTempo(cortesEdicao[quantidade - 1].fim)}`
        : "Arraste para marcar";
    document.getElementById("quantidadeTrechos").textContent = quantidade
        ? `${quantidade} trecho(s) selecionado(s)`
        : "Nenhum trecho selecionado";
    document.getElementById("limparTrechos").disabled = quantidade === 0;
    document.getElementById("bRecortar").disabled = quantidade === 0;
}

function tempoNaLinha(evento) {
    const linha = document.getElementById("linhaDoTempo");
    const retangulo = linha.getBoundingClientRect();
    const posicao = Math.max(0, Math.min(1, (evento.clientX - retangulo.left) / retangulo.width));
    return posicao * duracaoEdicao;
}

function atualizarSelecaoTemporaria(inicio, fim) {
    const selecao = document.getElementById("trechoEmSelecao");
    const menor = Math.min(inicio, fim);
    const maior = Math.max(inicio, fim);
    selecao.style.left = `${(menor / duracaoEdicao) * 100}%`;
    selecao.style.width = `${((maior - menor) / duracaoEdicao) * 100}%`;
    selecao.style.display = maior > menor ? "block" : "none";
    document.getElementById("resumoLinhaTempo").textContent =
        `${formatarTempo(menor)} – ${formatarTempo(maior)}`;
}

function configurarLinhaDoTempo() {
    const linha = document.getElementById("linhaDoTempo");
    linha.addEventListener("pointerdown", evento => {
        if (!duracaoEdicao) return;
        inicioArraste = tempoNaLinha(evento);
        atualizarSelecaoTemporaria(inicioArraste, inicioArraste);
        linha.setPointerCapture(evento.pointerId);
    });
    linha.addEventListener("pointermove", evento => {
        if (inicioArraste !== null) {
            atualizarSelecaoTemporaria(inicioArraste, tempoNaLinha(evento));
        } else if (duracaoEdicao) {
            document.getElementById("resumoLinhaTempo").textContent =
                `Posição: ${formatarTempo(tempoNaLinha(evento))}`;
        }
    });
    linha.addEventListener("pointerleave", () => {
        if (inicioArraste === null) renderizarTrechos();
    });
    linha.addEventListener("pointerup", evento => {
        if (inicioArraste === null) return;
        const fimArraste = tempoNaLinha(evento);
        document.getElementById("trechoEmSelecao").style.display = "none";
        if (Math.abs(fimArraste - inicioArraste) >= 0.1) {
            adicionarTrecho(
                Math.min(inicioArraste, fimArraste),
                Math.max(inicioArraste, fimArraste),
                true
            );
        } else {
            renderizarTrechos();
        }
        inicioArraste = null;
    });
    linha.addEventListener("pointercancel", () => {
        inicioArraste = null;
        document.getElementById("trechoEmSelecao").style.display = "none";
    });
}

async function recortarTrecho() {
    if (!arquivoEdicao || !cortesEdicao.length) {
        aviso("Selecione um arquivo e marque pelo menos um trecho para remover.");
        return;
    }

    bloquearTela("Removendo os trechos selecionados...");

    try {
        const resultado = await eel.recortar_trechos(arquivoEdicao, cortesEdicao)();
        aviso(resultado);
    } catch (err) {
        console.error("Erro ao recortar o arquivo:", err);
        aviso("Erro ao recortar o arquivo! Verifique se o formato é compatível.");
    } finally {
        desbloquearTela();
    }
}

function verificador(url, pasta) {
    if (!url) {
        aviso("Por favor, cole um link válido.");
        return false;
    }

    if (!pasta) {
        aviso("Por favor, selecione a pasta de destino.");
        return false;
    }
    return true;
}

async function baixarAudio() {
    const url = document.getElementById('url').value.trim();
    const pasta = document.getElementById("pasta").value;

    if (!verificador(url, pasta)) return;

    bloquearTela();

    try {
        const resultado = await eel.download_youtube_audio(url, pasta)();
        aviso(resultado);
        limpar();
    } catch (err) {
        aviso("Erro ao baixar o áudio! Erro Interno!");
    } finally {
        desbloquearTela();
    }
}

async function baixarVideo() {
    const url = document.getElementById('url').value.trim();
    const pasta = document.getElementById("pasta").value;

    if (!verificador(url, pasta)) return;

    bloquearTela();

    try {
        const resultado = await eel.download_youtube_video(url, pasta)();
        aviso(resultado);
        limpar();
    } catch (err) {
        aviso("Erro ao baixar o vídeo! Erro Interno!");
    } finally {
        desbloquearTela();
    }
}

async function baixarAudioSpotify() {
    const url = document.getElementById('url').value.trim();
    const pasta = document.getElementById("pasta").value;

    if (!verificador(url, pasta)) return;

    bloquearTela();

    try {
        const resultado = await eel.download_spotify_audio(url, pasta)();
        aviso(resultado);
        limpar();
    } catch (err) {
        aviso("Erro ao baixar o áudio! Erro Interno!");
    } finally {
        desbloquearTela();
    }
}

function bloquearTela(mensagem = "Seu download está sendo preparado.") {
    const gifSource = document.getElementById('loading-gif-source');
    const overlay = document.createElement('div');
    overlay.id = 'overlay-bloqueio';
    overlay.className = 'overlay-bloqueio';
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-live', 'polite');
    overlay.innerHTML = `
        <div class="bloqueio-cartao">
            <div class="bloqueio-indicador">
                <img alt="" hidden>
                <span class="spinner-fallback" aria-hidden="true"></span>
            </div>
            <strong>Aguarde...</strong>
            <span class="progresso-bloqueio">Seu download está sendo preparado.</span>
        </div>
    `;

    const imagem = overlay.querySelector('.bloqueio-indicador img');
    const spinner = overlay.querySelector('.spinner-fallback');
    overlay.querySelector('.progresso-bloqueio').textContent = mensagem;
    const mostrarFallback = () => {
        console.error('Não foi possível carregar o GIF de carregamento.');
        imagem.hidden = true;
        spinner.hidden = false;
    };
    const mostrarGif = () => {
        imagem.hidden = false;
        spinner.hidden = true;
    };

    imagem.addEventListener('error', mostrarFallback, { once: true });
    imagem.addEventListener('load', mostrarGif, { once: true });
    document.body.appendChild(overlay);
    imagem.src = gifSource.src;
    if (imagem.complete) {
        if (imagem.naturalWidth > 0) {
            mostrarGif();
        } else {
            mostrarFallback();
        }
    }
    document.getElementById('pagina').inert = true;
}

function desbloquearTela() {
    const overlay = document.getElementById('overlay-bloqueio');
    if (overlay) overlay.remove();
    document.getElementById('pagina').inert = false;
}


eel.expose(atualizar_progresso);
function atualizar_progresso(mensagem) {
    const statusDiv = document.getElementById('status');
    statusDiv.style.display = 'block';
    statusDiv.textContent = mensagem;

    const progresso = document.querySelector('#overlay-bloqueio .progresso-bloqueio');
    if (progresso) progresso.textContent = mensagem;
}

function selecionarModo() {
    const step = tutorialStepsDownload[0];
    const target = document.querySelector(step.element);

    if (!target) return;

    if (lastHighlighted) {
        lastHighlighted.classList.remove('tutorial-highlight');
    }

    target.classList.add('tutorial-highlight');
    lastHighlighted = target;

    overlay = document.createElement('div');
    overlay.id = 'tutorial-overlay';
    document.body.appendChild(overlay);

    tooltip = document.createElement('div');
    tooltip.className = 'tutorial-tooltip';
    document.body.appendChild(tooltip);

    overlay.style.display = 'block';

    const rect = target.getBoundingClientRect();

    tooltip.innerHTML = `
            <p>${step.message}</p>
            <button onclick="fecharTutorialSimples()">OK</button>
        `;

    const tooltipWidth = 300;
    const offsetX = step.offsetX || 0;

    let top, left;

    switch (step.position) {
        case 'top':
            top = rect.top - tooltip.offsetHeight - 10;
            left = rect.left + (rect.width / 2) - (tooltipWidth / 2) + offsetX;
            break;
        case 'bottom':
            top = rect.bottom + 10;
            left = rect.left + (rect.width / 2) - (tooltipWidth / 2) + offsetX;
            break;
        default:
            top = rect.bottom + 10;
            left = rect.left + (rect.width / 2) - (tooltipWidth / 2) + offsetX;
    }

    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
    tooltip.style.display = 'grid';
}

function fecharTutorialSimples() {
    overlay.remove();
    tooltip.remove();
    if (lastHighlighted) {
        lastHighlighted.classList.remove('tutorial-highlight');
    }
}

function verificaModo() {
    const modoAtivo = document.getElementById("modoAtivo").textContent;
    const pastaInput = document.getElementById('pasta');
    const urlInput = document.getElementById('url');

    if (modoAtivo === "Música Spotify (.mp3)") {
        pastaInput.placeholder = "Ex.: C:\\Meus Downloads\\Spotify";
        urlInput.placeholder = "Ex.: https://open.spotify.com/intl-pt/track/abc123xyz";
    } else {
        pastaInput.placeholder = "Ex.: C:\\Meus Downloads\\Músicas";
        urlInput.placeholder = "Ex.: https://www.youtube.com/watch?v=abc123xyz";
    }
}

function modo(tipo) {

    const modosVisuais = {
        "Música": "musica",
        "Vídeo": "video",
        "Spotify": "spotify",
        "Editar": "editar"
    };
    const modoSelecionado = modosVisuais[tipo];

    document.querySelectorAll(".modo-opcao").forEach(botao => {
        const selecionado = botao.id === modoSelecionado;
        botao.classList.toggle("ativo", selecionado);
        botao.setAttribute("aria-pressed", String(selecionado));
    });
    document.getElementById("conteudo").dataset.modo = modoSelecionado || "nenhum";
    const formularioDownload = document.getElementById("formularioDownload");
    const formularioEdicao = document.getElementById("formularioEdicao");

    if (tipo === "Editar") {
        document.getElementById("conteudo").classList.add("editor-aberto");
        formularioDownload.style.display = "none";
        formularioEdicao.style.display = "block";
        return;
    }

    document.getElementById("conteudo").classList.remove("editor-aberto");
    formularioDownload.style.display = "block";
    formularioEdicao.style.display = "none";

    const elementos = {
        bAudio: document.getElementById("bAudio"),
        bVideo: document.getElementById("bVideo"),
        bAudioSpotify: document.getElementById("bAudioSpotify"),
        bSelecao: document.getElementById("bSelecao"),
        modoAtivo: document.getElementById("modoAtivo")
    };

    const modos = {
        "Música": {
            texto: "Música Youtube (.mp3)",
            mostrar: ["bAudio"],
        },
        "Vídeo": {
            texto: "Vídeo Youtube (.mp4)",
            mostrar: ["bVideo"],
        },
        "Spotify": {
            texto: "Música Spotify (.mp3)",
            mostrar: ["bAudioSpotify"],
        },
        "default": {
            texto: "Nenhum",
            mostrar: ["bSelecao"],
        }
    };

    const atual = modos[tipo] || modos["default"];
    elementos.modoAtivo.textContent = atual.texto;

    Object.keys(elementos).forEach(id => {
        if (id !== "modoAtivo")
            elementos[id].style.display = "none";
    });

    atual.mostrar.forEach(id => {
        elementos[id].style.display = "block";
    });

    verificaModo();
}

let avisoTimeout = null;

function aviso(mensagem) {
    const avisoDiv = document.getElementById('status');
    avisoDiv.style.display = 'block';
    avisoDiv.textContent = mensagem;

    if (avisoTimeout) {
        clearTimeout(avisoTimeout);
    }

    avisoTimeout = setTimeout(() => {
        avisoDiv.style.display = 'none';
        avisoTimeout = null;
    }, 10000);
}

function limpar() {
    document.getElementById('url').value = '';
}

async function sair() {
    eel.sair_do_app()();
    window.close();
}

const tutorialStepsDownload = [
    {
        element: '#modo',
        message: '🟢 Escolha acima o seu modo preferido: Música ou Vídeo.',
        position: 'bottom',
        offsetX: 80
    },
    {
        element: '#url',
        message: '🔗 Cole aqui o link do YouTube ou Spotify que você deseja baixar.',
        position: 'bottom'
    },
    {
        element: '#diretorio',
        message: '📁 Selecione a pasta onde seu arquivo será salvo.',
        position: 'top'
    },
    {
        element: '#botoes',
        visibleButton: true,
        message: '⬇️ Clique no botão "Baixar" conforme o modo escolhido!',
        position: 'top'
    }
];

let etapasTutorialAtual = tutorialStepsDownload;
let currentStep = 0;
let overlay, tooltip, lastHighlighted;

function iniciarTutorial() {
    const estaEditando = document.getElementById("conteudo").dataset.modo === "editar";
    const controlesVisiveis = document.getElementById("controlesRecorte").style.display !== "none";
    etapasTutorialAtual = estaEditando
        ? controlesVisiveis
            ? [
                {
                    element: '#selecionarArquivo',
                    message: 'Escolha outro arquivo aqui quando quiser começar uma nova edição.',
                    position: 'bottom'
                },
                {
                    element: '#linhaDoTempo',
                    message: 'Arraste na linha do tempo para marcar os trechos a remover. Os intervalos em vermelho serão cortados.',
                    position: 'top'
                },
                {
                    element: '.intervalo-recorte',
                    message: 'Se preferir, informe os tempos em segundos e adicione o trecho por aqui.',
                    position: 'top'
                },
                {
                    element: '.lista-trechos-cabecalho',
                    message: 'Revise os intervalos selecionados e remova individualmente os que não quiser.',
                    position: 'top'
                },
                {
                    element: '#bRecortar',
                    message: 'Quando terminar, clique aqui. O original será preservado e uma nova cópia será criada.',
                    position: 'top'
                }
            ]
            : [
                {
                    element: '#selecionarArquivo',
                    message: 'Escolha o arquivo de áudio ou vídeo que deseja editar.',
                    position: 'bottom'
                },
                {
                    element: '#formularioEdicao',
                    message: 'Depois de selecionar o arquivo, arraste na linha do tempo para marcar um ou mais trechos. Você também pode informar os tempos manualmente.',
                    position: 'top'
                }
            ]
        : tutorialStepsDownload;

    currentStep = 0;
    overlay = document.createElement('div');
    overlay.id = 'tutorial-overlay';
    document.body.appendChild(overlay);

    tooltip = document.createElement('div');
    tooltip.className = 'tutorial-tooltip';
    document.body.appendChild(tooltip);

    overlay.style.display = 'block';
    mostrarPasso();
}

function mostrarPasso() {
    const step = etapasTutorialAtual[currentStep];
    const target = step.visibleButton
        ? Array.from(document.querySelectorAll(`${step.element} button`))
            .find(button => window.getComputedStyle(button).display !== 'none')
        : document.querySelector(step.element);

    if (!target || target.getClientRects().length === 0) {
        finalizarTutorial();
        return;
    }

    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });

    if (lastHighlighted) {
        lastHighlighted.classList.remove('tutorial-highlight');
    }

    target.classList.add('tutorial-highlight');
    lastHighlighted = target;

    const rect = target.getBoundingClientRect();

    tooltip.innerHTML = `
        <p>${step.message}</p>
        <button onclick="proximoPasso()">Próximo</button>
    `;

    const tooltipWidth = Math.min(300, window.innerWidth - 28);

    let top, left;

    const offsetX = step.offsetX || 0;

    switch (step.position) {
        case 'top':
            top = rect.top - tooltip.offsetHeight - 10;
            left = rect.left + (rect.width / 2) - (tooltipWidth / 2) + offsetX;
            break;
        case 'bottom':
            top = rect.bottom + 10;
            left = rect.left + (rect.width / 2) - (tooltipWidth / 2) + offsetX;
            break;
        default:
            top = rect.bottom + 10;
            left = rect.left + (rect.width / 2) - (tooltipWidth / 2) + offsetX;
    }

    top = Math.max(12, Math.min(top, window.innerHeight - tooltip.offsetHeight - 12));
    left = Math.max(14, Math.min(left, window.innerWidth - tooltipWidth - 14));
    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
    tooltip.style.display = 'grid';
}

function proximoPasso() {
    currentStep++;
    if (currentStep >= etapasTutorialAtual.length) {
        finalizarTutorial();
    } else {
        mostrarPasso();
    }
}

function finalizarTutorial() {
    overlay.remove();
    tooltip.remove();
    if (lastHighlighted) {
        lastHighlighted.classList.remove('tutorial-highlight');
    }
    currentStep = 0;
}

window.onload = () => {
    configurarLinhaDoTempo();
    modo('Nenhum');
    if (window.screen && window.screen.availWidth && window.screen.availHeight) {
        const width = window.outerWidth;
        const height = window.outerHeight;
        const left = (window.screen.availWidth - width) / 2;
        const top = (window.screen.availHeight - height) / 2;
        window.moveTo(left, top);
    }
};