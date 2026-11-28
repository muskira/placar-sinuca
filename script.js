let vitoriasJogador1 = 0;
let vitoriasJogador2 = 0;
let seteZeroJogador1 = 0;
let seteZeroJogador2 = 0;
let bolaOitoJogador1 = 0;
let bolaOitoJogador2 = 0;
let bolaOitoBolaoJogador1 = 0;
let bolaOitoBolaoJogador2 = 0;
let historico = [];

// ================= SONS DOS BOTÕES =================
// Os sons dos botões verde, amarelo, vermelho e Resetar são gerados pelo próprio navegador (Web Audio API).
// O botão preto toca uma batida grave e uma voz (do próprio navegador) dizendo "Se fudeu!".
let contextoAudio = null;

function obterContextoAudio() {
    try {
        if (!contextoAudio) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            contextoAudio = new AudioCtx();
        }
        if (contextoAudio.state === "suspended") {
            contextoAudio.resume();
        }
        return contextoAudio;
    } catch (erro) {
        return null;
    }
}

// Toca uma nota: frequência inicial, frequência final (opcional), início (s), duração (s), tipo de onda e volume.
function tocarNota(ctx, freq, inicio, duracao, tipo = "sine", volume = 0.25, freqFinal = null) {
    const osc = ctx.createOscillator();
    const ganho = ctx.createGain();
    const t0 = ctx.currentTime + inicio;

    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqFinal) {
        osc.frequency.exponentialRampToValueAtTime(freqFinal, t0 + duracao);
    }

    ganho.gain.setValueAtTime(0.0001, t0);
    ganho.gain.exponentialRampToValueAtTime(volume, t0 + 0.02);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + duracao);

    osc.connect(ganho);
    ganho.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duracao + 0.05);
}

// Fala um texto em voz alta usando a voz do próprio navegador/aparelho (pt-BR).
function falar(texto, atrasoMs = 0, tom = 1, velocidade = 1) {
    try {
        if (!("speechSynthesis" in window)) return;

        setTimeout(() => {
            window.speechSynthesis.cancel();

            const fala = new SpeechSynthesisUtterance(texto);
            fala.lang = "pt-BR";
            fala.pitch = tom;
            fala.rate = velocidade;
            fala.volume = 1;

            const vozes = window.speechSynthesis.getVoices();
            const vozPtBr = vozes.find(v => v.lang === "pt-BR") || vozes.find(v => v.lang && v.lang.startsWith("pt"));
            if (vozPtBr) fala.voice = vozPtBr;

            window.speechSynthesis.speak(fala);
        }, atrasoMs);
    } catch (erro) {
        // Sem suporte a voz: o som da batida continua tocando normalmente.
    }
}

function tocarSom(tipo) {
    const ctx = obterContextoAudio();
    if (!ctx) return;

    switch (tipo) {
        case "vitoria": // verde: "ding-ding" alegre
            tocarNota(ctx, 659.25, 0, 0.18, "triangle", 0.3);
            tocarNota(ctx, 880.00, 0.12, 0.35, "triangle", 0.3);
            break;

        case "seteZero": // amarelo: fanfarra subindo
            [523.25, 659.25, 783.99, 1046.50].forEach((nota, i) => {
                tocarNota(ctx, nota, i * 0.11, 0.25, "square", 0.15);
            });
            tocarNota(ctx, 1046.50, 0.5, 0.6, "square", 0.15);
            tocarNota(ctx, 1318.51, 0.5, 0.6, "triangle", 0.2);
            break;

        case "bolaOito": // vermelho: trombone triste "uó-uó-uó-uóóó"
            tocarNota(ctx, 233.08, 0, 0.35, "sawtooth", 0.18);
            tocarNota(ctx, 220.00, 0.38, 0.35, "sawtooth", 0.18);
            tocarNota(ctx, 207.65, 0.76, 0.35, "sawtooth", 0.18);
            tocarNota(ctx, 196.00, 1.14, 0.9, "sawtooth", 0.18, 160);
            break;

        case "bolaOitoBolao": // preto: batida grave dramática + voz "Se fudeu!"
            tocarNota(ctx, 160, 0, 0.7, "sine", 0.6, 35);
            tocarNota(ctx, 110, 0, 0.9, "sawtooth", 0.12, 45);
            tocarNota(ctx, 82.41, 0.35, 1.0, "sawtooth", 0.12, 55);
            falar("Se fudeu!", 500, 0.6, 0.9);
            break;

        case "reset": // reiniciar: som descendente rápido
            tocarNota(ctx, 600, 0, 0.3, "triangle", 0.25, 150);
            break;
    }
}
// ===================================================

// O adversário fez a bola 8 antes do fim da partida: o jogador do cartão vence.
function registrarBolaOito(jogadorVencedor) {
    registrarVitoria(jogadorVencedor, false, true);
}

// O adversário fez a bola 8 + o bolão (bola branca) antes do fim da partida: o jogador do cartão vence.
function registrarBolaOitoBolao(jogadorVencedor) {
    registrarVitoria(jogadorVencedor, false, false, true);
}

function registrarVitoria(jogador, seteZero = false, bolaOito = false, bolaOitoBolao = false) {

    const nome1 = document.getElementById("nomeJogador1").value;
    const nome2 = document.getElementById("nomeJogador2").value;

    const card1 = document.getElementById("cardJogador1");
    const card2 = document.getElementById("cardJogador2");

    const agora = new Date();
    const dataFormatada = agora.toLocaleDateString("pt-BR") + " " + agora.toLocaleTimeString("pt-BR");

    let nomeVencedor, nomePerdedor, cardVencedor, cardPerdedor;

    if (jogador === 1) {
        vitoriasJogador1++;
        if (seteZero) seteZeroJogador1++;
        if (bolaOito) bolaOitoJogador2++; // jogador 2 fez a bola 8 e perdeu
        if (bolaOitoBolao) bolaOitoBolaoJogador2++; // jogador 2 fez a bola 8 + bolão e perdeu

        nomeVencedor = nome1;
        nomePerdedor = nome2;
        cardVencedor = card1;
        cardPerdedor = card2;
    } else {
        vitoriasJogador2++;
        if (seteZero) seteZeroJogador2++;
        if (bolaOito) bolaOitoJogador1++; // jogador 1 fez a bola 8 e perdeu
        if (bolaOitoBolao) bolaOitoBolaoJogador1++; // jogador 1 fez a bola 8 + bolão e perdeu

        nomeVencedor = nome2;
        nomePerdedor = nome1;
        cardVencedor = card2;
        cardPerdedor = card1;
    }

    cardVencedor.classList.add("destaque");
    cardPerdedor.classList.remove("destaque");

    // O brilho dourado só aparece quando a última vitória foi um 7 x 0
    cardVencedor.classList.toggle("destaque-sete-zero", seteZero);
    cardPerdedor.classList.remove("destaque-sete-zero");

    // O brilho preto aparece no cartão de quem fez a bola 8 + o bolão na última partida
    cardVencedor.classList.remove("destaque-bola-oito-bolao");
    cardPerdedor.classList.toggle("destaque-bola-oito-bolao", bolaOitoBolao);

    // O brilho vermelho aparece no cartão de quem fez a bola 8 na última partida
    cardVencedor.classList.remove("destaque-bola-oito");
    cardPerdedor.classList.toggle("destaque-bola-oito", bolaOito);

    historico.unshift({
        texto: bolaOitoBolao
            ? `💀 ${nomePerdedor} fez a bola 8 + o bolão e perdeu a partida para ${nomeVencedor}`
            : bolaOito
                ? `🎱 ${nomePerdedor} fez a bola 8 antes do fim da partida e perdeu para ${nomeVencedor}`
                : seteZero
                    ? `⭐ ${nomeVencedor} venceu de 7 x 0 contra ${nomePerdedor} (começou e matou todas as bolas!)`
                    : `🏆 ${nomeVencedor} venceu a partida contra ${nomePerdedor}`,
        data: dataFormatada,
        vencedor: nomeVencedor,
        perdedor: nomePerdedor,
        seteZero: seteZero,
        bolaOito: bolaOito,
        bolaOitoBolao: bolaOitoBolao,
        placarVencedorApos: jogador === 1 ? vitoriasJogador1 : vitoriasJogador2,
        placarPerdedorApos: jogador === 1 ? vitoriasJogador2 : vitoriasJogador1
    });

    tocarSom(bolaOitoBolao ? "bolaOitoBolao" : bolaOito ? "bolaOito" : seteZero ? "seteZero" : "vitoria");

    atualizarTela();
}

function montarEstatistica(elementoId, nome, vitorias, derrotas, seteZero, bolaOito, bolaOitoBolao) {
    const elemento = document.getElementById(elementoId);
    elemento.textContent = `🎱 ${nome}: ${vitorias} vitórias | ${derrotas} derrotas`;

    if (seteZero > 0) {
        const selo = document.createElement("span");
        selo.className = "stat-sete-zero";
        selo.textContent = `⭐ ${seteZero} vitória${seteZero > 1 ? "s" : ""} de 7 x 0`;
        elemento.appendChild(selo);
    }

    if (bolaOito > 0) {
        const selo = document.createElement("span");
        selo.className = "stat-bola-oito";
        selo.textContent = `🎱 ${bolaOito} vez${bolaOito > 1 ? "es" : ""} fez a bola 8 antes do fim`;
        elemento.appendChild(selo);
    }

    if (bolaOitoBolao > 0) {
        const selo = document.createElement("span");
        selo.className = "stat-bola-oito-bolao";
        selo.textContent = `💀 ${bolaOitoBolao} vez${bolaOitoBolao > 1 ? "es" : ""} fez a bola 8 + bolão`;
        elemento.appendChild(selo);
    }
}

function atualizarContadorSeteZero(elementoId, quantidade) {
    const elemento = document.getElementById(elementoId);

    if (quantidade > 0) {
        elemento.textContent = `⭐ ${quantidade} x 7 x 0`;
        elemento.classList.add("ativo");
    } else {
        elemento.textContent = "";
        elemento.classList.remove("ativo");
    }
}

function atualizarContadorBolaOitoBolao(elementoId, quantidade) {
    const elemento = document.getElementById(elementoId);

    if (quantidade > 0) {
        elemento.textContent = `💀 ${quantidade} x bola 8 + bolão`;
        elemento.classList.add("ativo");
    } else {
        elemento.textContent = "";
        elemento.classList.remove("ativo");
    }
}

function atualizarContadorBolaOito(elementoId, quantidade) {
    const elemento = document.getElementById(elementoId);

    if (quantidade > 0) {
        elemento.textContent = `🎱 ${quantidade} x bola 8 antes do fim`;
        elemento.classList.add("ativo");
    } else {
        elemento.textContent = "";
        elemento.classList.remove("ativo");
    }
}

function atualizarTela() {

    const nome1 = document.getElementById("nomeJogador1").value;
    const nome2 = document.getElementById("nomeJogador2").value;

    document.getElementById("placar1").innerText = vitoriasJogador1;
    document.getElementById("placar2").innerText = vitoriasJogador2;

    const derrotasJogador1 = vitoriasJogador2;
    const derrotasJogador2 = vitoriasJogador1;

    montarEstatistica("estatisticasJogador1", nome1, vitoriasJogador1, derrotasJogador1, seteZeroJogador1, bolaOitoJogador1, bolaOitoBolaoJogador1);
    montarEstatistica("estatisticasJogador2", nome2, vitoriasJogador2, derrotasJogador2, seteZeroJogador2, bolaOitoJogador2, bolaOitoBolaoJogador2);

    atualizarContadorSeteZero("seteZero1", seteZeroJogador1);
    atualizarContadorSeteZero("seteZero2", seteZeroJogador2);

    atualizarContadorBolaOito("bolaOito1", bolaOitoJogador1);
    atualizarContadorBolaOito("bolaOito2", bolaOitoJogador2);
    atualizarContadorBolaOitoBolao("bolaOitoBolao1", bolaOitoBolaoJogador1);
    atualizarContadorBolaOitoBolao("bolaOitoBolao2", bolaOitoBolaoJogador2);

    document.getElementById("totalPartidas").innerHTML =
        `📌 Total de partidas: ${vitoriasJogador1 + vitoriasJogador2}`;

    const lista = document.getElementById("listaHistorico");
    lista.innerHTML = "";

    historico.forEach(partida => {
        const item = document.createElement("li");
        item.textContent = `${partida.texto} — ${partida.data}`;
        if (partida.seteZero) {
            item.classList.add("sete-zero");
        }
        if (partida.bolaOito) {
            item.classList.add("bola-oito");
        }
        if (partida.bolaOitoBolao) {
            item.classList.add("bola-oito-bolao");
        }
        lista.appendChild(item);
    });
}

function gerarConteudoExportacao() {
    const nome1 = document.getElementById("nomeJogador1").value;
    const nome2 = document.getElementById("nomeJogador2").value;

    const derrotasJogador1 = vitoriasJogador2;
    const derrotasJogador2 = vitoriasJogador1;

    const agora = new Date();
    const dataExportacao = agora.toLocaleDateString("pt-BR") + " " + agora.toLocaleTimeString("pt-BR");

    let linhas = [];
    linhas.push("PLACAR DE SINUCA");
    linhas.push(`Exportado em: ${dataExportacao}`);
    linhas.push("");
    linhas.push("PLACAR GERAL");
    linhas.push(`${nome1}: ${vitoriasJogador1} vitórias (${seteZeroJogador1} de 7 x 0) | ${bolaOitoBolaoJogador1} vez(es) fez a bola 8 + bolão e perdeu | ${bolaOitoJogador1} vez(es) fez a bola 8 antes do fim da partida e perdeu | ${derrotasJogador1} derrotas`);
    linhas.push(`${nome2}: ${vitoriasJogador2} vitórias (${seteZeroJogador2} de 7 x 0) | ${bolaOitoBolaoJogador2} vez(es) fez a bola 8 + bolão e perdeu | ${bolaOitoJogador2} vez(es) fez a bola 8 antes do fim da partida e perdeu | ${derrotasJogador2} derrotas`);
    linhas.push(`Total de partidas: ${vitoriasJogador1 + vitoriasJogador2}`);
    linhas.push("");
    linhas.push("HISTÓRICO DAS PARTIDAS");

    if (historico.length === 0) {
        linhas.push("Nenhuma partida registrada.");
    } else {
        // historico está do mais recente para o mais antigo; exporta em ordem cronológica
        const historicoCronologico = [...historico].reverse();
        historicoCronologico.forEach((partida, indice) => {
            linhas.push(
                `${indice + 1}. [${partida.data}] Vencedor: ${partida.vencedor} | Perdedor: ${partida.perdedor} | Placar após a partida: ${partida.vencedor} ${partida.placarVencedorApos} x ${partida.placarPerdedorApos} ${partida.perdedor}${partida.seteZero ? " | ⭐ VITÓRIA DE 7 x 0" : ""}${partida.bolaOito ? " | 🎱 PERDEDOR FEZ A BOLA 8 ANTES DO FIM DA PARTIDA" : ""}${partida.bolaOitoBolao ? " | 💀 PERDEDOR FEZ A BOLA 8 + BOLÃO" : ""}`
            );
        });
    }

    return linhas.join("\r\n");
}

async function exportarPlacar() {
    const conteudo = gerarConteudoExportacao();
    const nomeArquivo = `placar-sinuca-${new Date().toISOString().slice(0, 10)}.txt`;

    // Navegadores com suporte à File System Access API (Chrome/Edge) mostram
    // a caixa de diálogo nativa "Salvar como", permitindo escolher a pasta.
    if (window.showSaveFilePicker) {
        try {
            const handle = await window.showSaveFilePicker({
                suggestedName: nomeArquivo,
                types: [
                    {
                        description: "Arquivo de texto",
                        accept: { "text/plain": [".txt"] }
                    }
                ]
            });

            const writable = await handle.createWritable();
            await writable.write(conteudo);
            await writable.close();
            return;
        } catch (erro) {
            // Usuário cancelou a caixa de diálogo: não faz nada.
            if (erro.name === "AbortError") {
                return;
            }
            // Qualquer outro erro: cai no método alternativo abaixo.
        }
    }

    // Alternativa para navegadores sem suporte (Firefox, Safari, etc.):
    // dispara o download padrão, que abre a caixa "Salvar como" do navegador.
    const blob = new Blob([conteudo], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = nomeArquivo;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function exportarPlacarExcel() {
    const nome1 = document.getElementById("nomeJogador1").value;
    const nome2 = document.getElementById("nomeJogador2").value;

    const derrotasJogador1 = vitoriasJogador2;
    const derrotasJogador2 = vitoriasJogador1;

    const agora = new Date();
    const dataExportacao = agora.toLocaleDateString("pt-BR") + " " + agora.toLocaleTimeString("pt-BR");

    // Planilha 1: Placar Geral
    const dadosPlacar = [
        ["PLACAR DE SINUCA"],
        [`Exportado em: ${dataExportacao}`],
        [],
        ["Jogador", "Vitórias", "Vitórias de 7 x 0", "Derrotas", "Vezes que fez a bola 8 + bolão e perdeu", "Vezes que fez a bola 8 antes do fim da partida e perdeu"],
        [nome1, vitoriasJogador1, seteZeroJogador1, derrotasJogador1, bolaOitoBolaoJogador1, bolaOitoJogador1],
        [nome2, vitoriasJogador2, seteZeroJogador2, derrotasJogador2, bolaOitoBolaoJogador2, bolaOitoJogador2],
        [],
        ["Total de partidas", vitoriasJogador1 + vitoriasJogador2]
    ];
    const planilhaPlacar = XLSX.utils.aoa_to_sheet(dadosPlacar);
    planilhaPlacar["!cols"] = [{ wch: 20 }, { wch: 12 }, { wch: 18 }, { wch: 12 }, { wch: 38 }, { wch: 48 }];

    // Planilha 2: Histórico das Partidas (ordem cronológica)
    const cabecalhoHistorico = ["#", "Data", "Vencedor", "Perdedor", "Placar Após a Partida", "Tipo"];
    const linhasHistorico = [];

    if (historico.length === 0) {
        linhasHistorico.push(["Nenhuma partida registrada."]);
    } else {
        const historicoCronologico = [...historico].reverse();
        historicoCronologico.forEach((partida, indice) => {
            linhasHistorico.push([
                indice + 1,
                partida.data,
                partida.vencedor,
                partida.perdedor,
                `${partida.vencedor} ${partida.placarVencedorApos} x ${partida.placarPerdedorApos} ${partida.perdedor}`,
                partida.bolaOitoBolao ? "💀 Perdedor fez a bola 8 + bolão" : partida.bolaOito ? "🎱 Perdedor fez a bola 8 antes do fim da partida" : partida.seteZero ? "⭐ Vitória de 7 x 0" : "Normal"
            ]);
        });
    }

    const planilhaHistorico = XLSX.utils.aoa_to_sheet([cabecalhoHistorico, ...linhasHistorico]);
    planilhaHistorico["!cols"] = [{ wch: 5 }, { wch: 20 }, { wch: 18 }, { wch: 18 }, { wch: 35 }, { wch: 20 }];

    const livro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(livro, planilhaPlacar, "Placar Geral");
    XLSX.utils.book_append_sheet(livro, planilhaHistorico, "Histórico");

    const nomeArquivo = `placar-sinuca-${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(livro, nomeArquivo);
}

function resetarPlacar() {

    tocarSom("reset");

    vitoriasJogador1 = 0;
    vitoriasJogador2 = 0;
    seteZeroJogador1 = 0;
    seteZeroJogador2 = 0;
    bolaOitoJogador1 = 0;
    bolaOitoJogador2 = 0;
    bolaOitoBolaoJogador1 = 0;
    bolaOitoBolaoJogador2 = 0;
    historico = [];

    document.getElementById("cardJogador1").classList.remove("destaque", "destaque-sete-zero", "destaque-bola-oito", "destaque-bola-oito-bolao");
    document.getElementById("cardJogador2").classList.remove("destaque", "destaque-sete-zero", "destaque-bola-oito", "destaque-bola-oito-bolao");

    atualizarTela();
}

atualizarTela();
