// ---------------- MENU E UTILS GLOBAL ----------------
async function carregarMenu() {
    try {
        const response = await fetch("menu.html");
        const menuHtml = await response.text();
        document.getElementById("menu").innerHTML = menuHtml;
    } catch (e) {
        console.error("Erro ao carregar menu:", e);
    }
}

function mostrarToast(mensagem) {
    let toast = document.getElementById("toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast";
        document.body.appendChild(toast);
    }
    toast.innerText = message = mensagem;
    toast.classList.add("show");
    setTimeout(() => { toast.classList.remove("show"); }, 3000);
}

function formatarDataBR(dataStr) {
    if (!dataStr) return "";
    let [ano, mes, dia] = dataStr.split("-");
    return `${dia}/${mes}/${ano}`;
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
}

window.addEventListener("DOMContentLoaded", () => {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
    }
});

