let atividadeEditandoId = null;

async function listarAtividades() {
    let atividades = await eel.listar_atividades()();
    let tbody = document.querySelector("#tabelaAtividades tbody");
    if (!tbody) return;
    tbody.innerHTML = "";
    
    atividades.forEach(a => {
        tbody.innerHTML += `
        <tr>
            <td>${a[0]}</td>
            <td>
                <button class="btn-primary" style="padding: 4px 8px; font-size: 12px;" onclick="editarAtividade(${a[1]})">Editar</button>
                <button class="btn-secondary" style="padding: 4px 8px; font-size: 12px; background: #e53935;" onclick="deletarAtividade(${a[1]})">Excluir</button>
            </td>
        </tr>`;
    });
}

async function salvarAtividade() {
    let descricaoInput = document.getElementById("descricao");
    let descricao = descricaoInput.value.trim();

    if (!descricao) {
        mostrarToast("⚠️ Por favor, insira a descrição da atividade.");
        return;
    }

    let msg;
    if (atividadeEditandoId) {
        msg = await eel.atualizar_atividade(atividadeEditandoId, descricao)();
        atividadeEditandoId = null;
    } else {
        msg = await eel.cadastrar_atividade(descricao)();
    }

    mostrarToast(msg);
    descricaoInput.value = "";
    listarAtividades();
}

async function editarAtividade(id) {
    let atividades = await eel.listar_atividades()();
    let atividade = atividades.find(x => x[1] === id);
    if (atividade) {
        document.getElementById("descricao").value = atividade[0];
        atividadeEditandoId = id;
    }
}

function cancelarEdicaoAtividade() {
    atividadeEditandoId = null;
    document.getElementById("descricao").value = "";
    mostrarToast("Edição cancelada.");
}

async function deletarAtividade(id) {
    if (confirm("Tem certeza que deseja excluir esta atividade?")) {
        let msg = await eel.deletar_atividade(id)();
        mostrarToast(msg);
        listarAtividades();
    }
}

// Inicialização da Página de Atividades
document.addEventListener("DOMContentLoaded", async () => {
    await carregarMenu();
    if (document.getElementById("tabelaAtividades")) {
        listarAtividades();
        
        let inputDescricao = document.getElementById("descricao");
        if (inputDescricao) {
            inputDescricao.addEventListener("keypress", function(e) {
                if (e.key === "Enter") {
                    salvarAtividade();
                }
            });
        }
    }
});