console.log(`%c 
 _____          _              _           __     __           _    
|_   _|        | |            | |          \\ \\   / /          | |   
  | | _ __  ___| |_ __ _ _ __ | |_ ___      \\ \\_/ /__  _   _  | |_  
  | || '_ \\/ __| __/ _\` | '_ \\| __/ _ \\      \\   / _ \\| | | | | __| 
 _| || | | \\__ \\ || (_| | | | | ||  __/       | | (_) | |_| | | |_  
 \\___/_| |_|___/\\__\\__,_|_| |_|\\__\\___|       |_|\\___/ \\__,_|  \\__| 
`, 'color: #00ffea');

console.log('%c📦 Versão: 1.0.0', 'color: #ffaa00; font-size: 14px;');
console.log('%c👨‍💻 Desenvolvido por: Gabriel Ramos Corrêa', 'color: #00ff00; font-size: 14px;');

async function selecionarPasta() {
    const path = await eel.selecionar_pasta()();
    if (path) {
        document.getElementById("pasta").value = path;
    }
}

async function baixarAudio() {
    const url = document.getElementById('url').value.trim();
    const pasta = document.getElementById("pasta").value;

    if (!url) {
        aviso("Por favor, cole um link válido.");
        return;
    }

    if (!pasta) {
        aviso("Por favor, selecione a pasta de destino.");
        return;
    }

    aviso("Aguarde...");
    document.getElementById("loading").style.display = "block";
    bloquearTela();

    try {
        const resultado = await eel.download_youtube_audio(url, pasta)();
        document.getElementById("loading").style.display = "none";
        aviso(resultado);
        desbloquearTela();
        limpar();
    } catch (err) {
        aviso("Erro ao baixar o áudio! Erro Interno!");
    }
}

async function baixarVideo() {
    const url = document.getElementById('url').value.trim();
    const pasta = document.getElementById("pasta").value;

    if (!url) {
        aviso("Por favor, cole um link válido.");
        return;
    }

    if (!pasta) {
        aviso("Por favor, selecione a pasta de destino.");
        return;
    }

    document.getElementById("loading").style.display = "block";
    bloquearTela();

    try {
        const resultado = await eel.download_youtube_video(url, pasta)();
        document.getElementById("loading").style.display = "none";
        aviso(resultado);
        desbloquearTela();
        limpar();
    } catch (err) {
        aviso("Erro ao baixar o vídeo! Erro Interno!");
    }
}

function bloquearTela() {
    const overlay = document.createElement('div');
    overlay.id = 'overlay-bloqueio';
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100vw';
    overlay.style.height = '100vh';
    overlay.style.zIndex = '9999';
    document.body.appendChild(overlay);
}

function desbloquearTela() {
    const overlay = document.getElementById('overlay-bloqueio');
    if (overlay) overlay.remove();
}


eel.expose(atualizar_progresso);
function atualizar_progresso(mensagem) {
    const statusDiv = document.getElementById('status');
    statusDiv.style.display = 'block';
    statusDiv.textContent = mensagem;
}

function selecionarModo() {
    const step = tutorialSteps[0];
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

function modo(tipo) {
    const botaoMusica = document.getElementById("bAudio");
    const botaoVideo = document.getElementById("bVideo");
    const botaoSelecao = document.getElementById("bSelecao");

    if (tipo === 'Música') {
        document.getElementById("modoAtivo").textContent = "Música (.mp3)";
        botaoMusica.style.display = "block";
        botaoSelecao.style.display = "none";
        botaoVideo.style.display = "none";
    } else if (tipo === 'Vídeo') {
        document.getElementById("modoAtivo").textContent = "Vídeo (.mp4)";
        botaoMusica.style.display = "none";
        botaoSelecao.style.display = "none";
        botaoVideo.style.display = "block";
    } else {
        document.getElementById("modoAtivo").textContent = "Nenhum";
        botaoSelecao.style.display = "block";
        botaoMusica.style.display = "none";
        botaoVideo.style.display = "none";
    }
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

const tutorialSteps = [
    {
        element: '#modo',
        message: '🟢 Escolha acima o seu modo preferido: Música ou Vídeo.',
        position: 'bottom',
        offsetX: 80
    },
    {
        element: '#url',
        message: '🔗 Cole aqui o link do YouTube que você deseja baixar.',
        position: 'bottom'
    },
    {
        element: '#diretorio',
        message: '📁 Selecione a pasta onde seu arquivo será salvo.',
        position: 'top'
    },
    {
        element: '#botoes',
        message: '⬇️ Clique no botão "Baixar" conforme o modo escolhido!',
        position: 'top'
    }
];

let currentStep = 0;
let overlay, tooltip, lastHighlighted;

function iniciarTutorial() {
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
    const step = tutorialSteps[currentStep];
    const target = document.querySelector(step.element);

    if (!target) return;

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

    const tooltipWidth = 300;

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

    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
    tooltip.style.display = 'grid';
}

function proximoPasso() {
    currentStep++;
    if (currentStep >= tutorialSteps.length) {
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
    modo('Nenhum');
    if (window.screen && window.screen.availWidth && window.screen.availHeight) {
        const width = window.outerWidth;
        const height = window.outerHeight;
        const left = (window.screen.availWidth - width) / 2;
        const top = (window.screen.availHeight - height) / 2;
        window.moveTo(left, top);
    }
};