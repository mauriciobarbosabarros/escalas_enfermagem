let diaSelecionado = ""; // Mantido por compatibilidade, mas o foco agora é a data real

// Executa ao carregar a página
document.addEventListener("DOMContentLoaded", async () => {
    if (typeof carregarMenu === "function") {
        await carregarMenu();
    }
    
    // Define a data de hoje automaticamente no campo de Registro
    let campoData = document.getElementById("dataFicha");
    if (campoData) {
        campoData.value = new Date().toISOString().split('T')[0];
    }
    
    // Carrega o histórico de fichas salvas
    atualizarTabelaHistorico();
});

// 🔥 CORREÇÃO: Faz o botão "+ Recomendar 7 Dias" funcionar perfeitamente
function definirRetornoSemanas(semanas) {
    const hoje = new Date();
    // Adiciona os dias correspondentes (7 dias * quantidade de semanas)
    hoje.setDate(hoje.getDate() + (7 * semanas));
    
    const campoRetorno = document.getElementById("dataRetorno");
    if (campoRetorno) {
        campoRetorno.value = hoje.toISOString().split('T')[0];
        mostrarToast(`📅 Retorno agendado para: ${hoje.toLocaleDateString('pt-BR')}`);
    }
}

// Calcula a idade exata em meses a partir da data de nascimento
function calcularMeses(dataNascimento) {
    if (!dataNascimento) return NaN;
    const nasc = new Date(dataNascimento + "T00:00:00");
    const hoje = new Date();
    
    let meses = (hoje.getFullYear() - nasc.getFullYear()) * 12;
    meses += hoje.getMonth() - nasc.getMonth();
    
    // Ajusta se o dia atual for menor que o dia do nascimento
    if (hoje.getDate() < nasc.getDate()) {
        meses--;
    }
    return meses;
}

// Controla a exibição dinâmica dos blocos de perguntas baseando-se na idade
function atualizarIdadeEPerguntas() {
    const dataNascInput = document.getElementById("dataNascimento").value;
    const badgeIdade = document.getElementById("badgeIdadeCalculada");
    
    const idadeMeses = calcularMeses(dataNascInput);
    
    if (isNaN(idadeMeses) || idadeMeses < 0) {
        badgeIdade.innerText = "Idade: --";
        document.getElementById("blocoMenos4Meses").style.display = "none";
        document.getElementById("blocoMais6Meses").style.display = "none";
        document.getElementById("avisoIdade").style.display = "block";
        return;
    }
    
    badgeIdade.innerText = `Idade Calculada: ${idadeMeses} ${idadeMeses === 1 ? 'mês' : 'meses'}`;
    
    const blocoMenos4 = document.getElementById("blocoMenos4Meses");
    const blocoMais6 = document.getElementById("blocoMais6Meses");
    const aviso = document.getElementById("avisoIdade");
    
    aviso.style.display = "none";
    if (idadeMeses < 6) {
        blocoMenos4.style.display = "block";
        blocoMais6.style.display = "none";
    } else if (idadeMeses >= 6) {
        blocoMenos4.style.display = "none";
        blocoMais6.style.display = "block";
    } else {
        blocoMenos4.style.display = "none";
        blocoMais6.style.display = "none";
        aviso.style.display = "block";
        aviso.innerText = `ℹ️ Criança com ${idadeMeses} meses (Transição). Siga as orientações de desenvolvimento gerais.`;
    }
    
    analisarAlertasClinicos();
}

// ⚠️ Análise em tempo real de riscos psicossociais
function analisarAlertasClinicos() {
    const obsMovimentos = document.getElementById("obsMovimentos").value;
    const obsConforto = document.getElementById("obsConforto").value;
    const obsCorrecao = document.getElementById("obsCorrecao").value;
    const alerta = document.getElementById("alertaClinico");

    // Se houver mais de uma conduta de risco marcadas como "Auxiliar"
    let contagemRisco = 0;
    if (obsMovimentos === "Auxiliar") contagemRisco++;
    if (obsConforto === "Auxiliar") contagemRisco++;
    if (obsCorrecao === "Auxiliar") contagemRisco++;

    if (contagemRisco >= 2) {
        alerta.style.display = "block";
    } else {
        alerta.style.display = "none";
    }
}

// 🔥 CORREÇÃO: Função salvar com a estrutura de dados correta mapeando os calendários
async function gravarFicha() {
    const nome = document.getElementById("nomeCrianca").value.trim();
    const dataNasc = document.getElementById("dataNascimento").value;

    if (!nome || !dataNasc) {
        mostrarToast("⚠️ Preencha obrigatoriamente o nome e a data de nascimento.");
        return;
    }

    const idadeInt = calcularMeses(dataNasc);

    // Mapeamento idêntico ao esperado pelas novas colunas do SQLite
    let payload = {
        data: document.getElementById("dataFicha").value,
        nome_crianca: nome,
        sobrenome_crianca: document.getElementById("sobrenomeCrianca").value.trim(),
        data_nascimento: dataNasc, // Passando a data em formato AAAA-MM-DD
        nome_cuidador: document.getElementById("nomeCuidador").value.trim(),
        parentesco: document.getElementById("parentescoCuidador").value,
        endereco: document.getElementById("enderecoComunidade").value.trim(),
        obs_movimentos: document.getElementById("obsMovimentos").value,
        obs_conforto: document.getElementById("obsConforto").value,
        obs_correcao: document.getElementById("obsCorrecao").value,
        data_retorno: document.getElementById("dataRetorno").value, // Passando a data do calendário
        perg_brincar: "", perg_conversar: "", perg_sorrir: "", perg_aprendizado: ""
    };

    // Alimenta as perguntas condicionais com base nos blocos visíveis
    if (idadeInt < 4) {
        payload.perg_brincar = document.getElementById("pergBrincarMenos4").value;
        payload.perg_conversar = document.getElementById("pergConversarMenos4").value;
        payload.perg_sorrir = document.getElementById("pergSorrirMenos4").value;
    } else if (idadeInt >= 6) {
        payload.perg_brincar = document.getElementById("pergBrincarMais6").value;
        payload.perg_conversar = document.getElementById("pergConversarMais6").value;
        payload.perg_sorrir = document.getElementById("pergSorrirMais6").value;
        payload.perg_aprendizado = document.getElementById("pergAprendizadoMais6").value;
    }

    try {
        // Envia para o backend Python através do Eel
        let msg = await eel.salvar_ficha(payload)();
        mostrarToast(msg);
        limparFicha();
        atualizarTabelaHistorico();
    } catch (error) {
        mostrarToast("❌ Erro de comunicação com o sistema de arquivos.");
        console.error(error);
    }
}

// Reseta o formulário e limpa os estados dinâmicos
function limparFicha() {
    document.getElementById("formFicha").reset();
    document.getElementById("badgeIdadeCalculada").innerText = "Idade: --";
    document.getElementById("alertaClinico").style.display = "none";
    
    // Oculta os blocos de perguntas
    document.getElementById("blocoMenos4Meses").style.display = "none";
    document.getElementById("blocoMais6Meses").style.display = "none";
    document.getElementById("avisoIdade").style.display = "block";
    document.getElementById("avisoIdade").innerText = "Informe a data de nascimento da criança para visualizar o questionário clínico correto.";
    
    // Restaura a data de hoje no registro
    document.getElementById("dataFicha").value = new Date().toISOString().split('T')[0];
}

// 📊 Busca os dados salvos para renderizar no histórico (Opcional - Requer função de listar no python)
async function atualizarTabelaHistorico() {
    const corpoTabela = document.querySelector("#tabelaFichas tbody");
    if (!corpoTabela) return;
    
    // Verifica se a função existe exposta no Eel para não quebrar a tela
    if (typeof eel.listar_fichas === "function") {
        let fichas = await eel.listar_fichas()();
        corpoTabela.innerHTML = "";
        
        fichas.forEach(f => {
            let dataReg = f[1] ? f[1].split('-').reverse().join('/') : '--';
            let dataNasc = f[4] ? f[4].split('-').reverse().join('/') : '--';
            let dataRet = f[15] ? f[15].split('-').reverse().join('/') : 'Não agendado';
            
            corpoTabela.innerHTML += `
                <tr>
                    <td style="padding: 10px; border-bottom: 1px solid #ddd;">${dataReg}</td>
                    <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>${f[2]} ${f[3] || ''}</strong></td>
                    <td style="padding: 10px; border-bottom: 1px solid #ddd;">${dataNasc}</td>
                    <td style="padding: 10px; border-bottom: 1px solid #ddd;">${f[5] || 'Não informado'} (${f[6]})</td>
                    <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>${dataRet}</strong></td>
                </tr>
            `;
        });
    } else {
        corpoTabela.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:15px; color:#999;">Histórico pronto. Adicione a função 'listar_fichas' no python para visualizar os dados salvos aqui.</td></tr>`;
    }
}