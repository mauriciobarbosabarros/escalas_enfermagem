let medEditandoId = null;

async function listarMedicamentos() {
    let meds = await eel.listar_medicamentos()();
    renderizarTabelaMedicamentos(meds);
    atualizarKPIsMedicamentos(meds);
}

function renderizarTabelaMedicamentos(meds) {
    let tbody = document.querySelector("#tabelaMedicamentos tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    let hoje = new Date();
    let daqui30Dias = new Date();
    daqui30Dias.setDate(hoje.getDate() + 30);

    meds.forEach(m => {
        let validade = m[9] ? new Date(m[9] + "T00:00:00") : null;
        let statusClass = "status-ok";
        let statusTexto = "OK";

        if (validade) {
            if (validade < hoje) {
                statusClass = "status-vencido";
                statusTexto = "Vencido";
            } else if (validade <= daqui30Dias) {
                statusClass = "status-vencendo";
                statusTexto = "Vencendo";
            }
        }

        tbody.innerHTML += `
        <tr>
            <td>${m[1]}</td>
            <td>${m[2] || "-"}</td>
            <td>${m[3] || "-"}</td>
            <td>${m[4] || "-"}</td>
            <td>${m[5]}</td>
            <td>${m[6] || "-"}</td>
            <td>${m[7] || "-"}</td>
            <td>${formatarDataBR(m[8])}</td>
            <td>${formatarDataBR(m[9])}</td>
            <td>${m[10] || "-"}</td>
            <td><span class="status-badge ${statusClass}">${statusTexto}</span></td>
            <td>
                <button class="btn-primary" style="padding:4px 8px; font-size:12px;" onclick="editarMedicamento(${m[0]})">Editar</button>
                <button class="btn-secondary" style="padding:4px 8px; font-size:12px; background:#e53935;" onclick="deletarMedicamento(${m[0]})">Excluir</button>
            </td>
        </tr>`;
    });
}

async function salvarMedicamento() {
    let nome = document.getElementById("nomeMed").value.trim();
    let composicao = document.getElementById("composicaoMed").value.trim();
    let ean = document.getElementById("eanMed").value.trim();
    let unidade = document.getElementById("unidadeMed").value.trim();
    let quantidade = document.getElementById("quantidadeMed").value;
    let lote = document.getElementById("loteMed").value.trim();
    let classe = document.getElementById("classeMed").value.trim();
    let fabricacao = document.getElementById("fabricacaoMed").value;
    let validade = document.getElementById("validadeMed").value;
    let controle = document.getElementById("controleMed").value.trim();

    if (!nome || !quantidade) {
        mostrarToast("⚠️ Nome Comercial e Quantidade são campos obrigatórios.");
        return;
    }

    let msg;
    if (medEditandoId) {
        msg = await eel.atualizar_medicamento(medEditandoId, nome, composicao, ean, unidade, parseInt(quantidade), lote, classe, fabricacao, validade, controle)();
        medEditandoId = null;
        document.getElementById("botaoCancelarMed").style.display = "none";
        document.getElementById("botaoSalvarMed").innerText = "Cadastrar";
    } else {
        msg = await eel.cadastrar_medicamento(nome, composicao, ean, unidade, parseInt(quantidade), lote, classe, fabricacao, validade, controle)();
    }

    mostrarToast(msg);
    limparFormularioMedicamento();
    listarMedicamentos();
}

async function editarMedicamento(id) {
    let meds = await eel.listar_medicamentos()();
    let m = meds.find(x => x[0] === id);
    if (m) {
        medEditandoId = id;
        document.getElementById("nomeMed").value = m[1];
        document.getElementById("composicaoMed").value = m[2];
        document.getElementById("eanMed").value = m[3];
        document.getElementById("unidadeMed").value = m[4];
        document.getElementById("quantidadeMed").value = m[5];
        document.getElementById("loteMed").value = m[6];
        document.getElementById("classeMed").value = m[7];
        document.getElementById("fabricacaoMed").value = m[8];
        document.getElementById("validadeMed").value = m[9];
        document.getElementById("controleMed").value = m[10];

        document.getElementById("botaoSalvarMed").innerText = "Atualizar";
        document.getElementById("botaoCancelarMed").style.display = "inline-block";
    }
}

function cancelarEdicaoMed() {
    medEditandoId = null;
    limparFormularioMedicamento();
    document.getElementById("botaoCancelarMed").style.display = "none";
    document.getElementById("botaoSalvarMed").innerText = "Cadastrar";
    mostrarToast("Edição de medicamento cancelada.");
}

function limparFormularioMedicamento() {
    [
        "nomeMed", "composicaoMed", "eanMed", "unidadeMed", "quantidadeMed",
        "loteMed", "classeMed", "fabricacaoMed", "validadeMed", "controleMed"
    ].forEach(id => {
        let el = document.getElementById(id);
        if (el) el.value = "";
    });
}

async function deletarMedicamento(id) {
    if (confirm("Deseja mesmo remover este medicamento?")) {
        let msg = await eel.deletar_medicamento(id)();
        mostrarToast(msg);
        listarMedicamentos();
    }
}

function atualizarKPIsMedicamentos(meds) {
    let kpiContainer = document.getElementById("dashboardKPIsMed");
    let badge = document.getElementById("badgeMedicamentos");

    let totalItens = meds.length;
    let totalQtd = meds.reduce((acc, current) => acc + current[5], 0);

    let hoje = new Date();
    let daqui30Dias = new Date();
    daqui30Dias.setDate(hoje.getDate() + 30);

    let vencidos = 0;
    let vencendo = 0;

    meds.forEach(m => {
        if (m[9]) {
            let validade = new Date(m[9] + "T00:00:00");
            if (validade < hoje) vencidos++;
            else if (validade <= daqui30Dias) vencendo++;
        }
    });

    if (kpiContainer) {
        kpiContainer.innerHTML = `
            <div class="kpi-card">Tipos de Medicamentos: <strong>${totalItens}</strong></div>
            <div class="kpi-card">Total Unidades: <strong>${totalQtd}</strong></div>
            <div class="kpi-card" style="border-left: 4px solid #e53935;">Vencidos: <strong style="color:#e53935;">${vencidos}</strong></div>
            <div class="kpi-card" style="border-left: 4px solid #ffb300;">Vencendo (30d): <strong style="color:#ffb300;">${vencendo}</strong></div>
        `;
    }

    // Gerencia a badge vermelha de alerta no Menu Lateral/Superior
    if (badge) {
        let alertas_totais = vencidos + vencendo;
        if (alertas_Totais > 0) {
            badge.innerText = alertas_Totais;
            badge.style.display = "inline-block";
        } else {
            badge.style.display = "none";
        }
    }
}

async function filtrarMedicamentos() {
    let statusFiltro = document.getElementById("statusFiltro").value;
    let meds = await eel.listar_medicamentos()();

    if (!statusFiltro) {
        renderizarTabelaMedicamentos(meds);
        return;
    }

    let hoje = new Date();
    let daqui30Dias = new Date();
    daqui30Dias.setDate(hoje.getDate() + 30);

    let filtrados = meds.filter(m => {
        if (!m[9]) return statusFiltro === ""; 
        let validade = new Date(m[9] + "T00:00:00");

        if (statusFiltro === "vencido") return validade < hoje;
        if (statusFiltro === "vencendo") return validade >= hoje && validade <= daqui30Dias;
        if (statusFiltro === "ok") return validade > daqui30Dias;
        return true;
    });

    renderizarTabelaMedicamentos(filtrados);
}

// Inicialização da Página de Medicamentos
document.addEventListener("DOMContentLoaded", async () => {
    await carregarMenu();
    if (document.getElementById("tabelaMedicamentos")) {
        await listarMedicamentos();

        // Captura o evento Enter em todos os campos do formulário médico
        [
            "nomeMed", "composicaoMed", "eanMed", "unidadeMed", "quantidadeMed",
            "loteMed", "classeMed", "fabricacaoMed", "validadeMed", "controleMed"
        ].forEach(id => {
            let input = document.getElementById(id);
            if (input) {
                input.addEventListener("keypress", function(e) {
                    if (e.key === "Enter") {
                        salvarMedicamento();
                    }
                });
            }
        });
    } else {
        // Se estiver em outra página, apenas chama os dados do banco para manter a badge de notificações atualizada no menu!
        let meds = await eel.listar_medicamentos()();
        atualizarKPIsMedicamentos(meds);
    }
});