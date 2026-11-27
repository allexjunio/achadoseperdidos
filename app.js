
const LS = {
    ler(k, padrao) { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } },
    gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};

const EXEMPLOS = [
    { id: "e1", nome: "Carteira preta", categoria: "Acessórios", local: "Faculdade", tipo: "achado", descricao: "Encontrada perto da biblioteca. Tem alguns cartões dentro.", contato: "contato@exemplo.com", donoNome: "Exemplo", dono: null, data: "2026-11-20", foto: null, resolvido: false },
    { id: "e2", nome: "Chaveiro", categoria: "Chaves", local: "Centro", tipo: "perdido", descricao: "Chaveiro com três chaves e um pingente azul.", contato: "contato@exemplo.com", donoNome: "Exemplo", dono: null, data: "2026-11-22", foto: null, resolvido: false },
    { id: "e3", nome: "Fone de ouvido branco", categoria: "Eletrônicos", local: "Ponto de ônibus", tipo: "perdido", descricao: "Fone sem fio, estojo branco.", contato: "contato@exemplo.com", donoNome: "Exemplo", dono: null, data: "2026-11-24", foto: null, resolvido: false },
    { id: "e4", nome: "Casaco azul", categoria: "Roupas", local: "Cantina", tipo: "achado", descricao: "Casaco azul-marinho, tamanho M.", contato: "contato@exemplo.com", donoNome: "Exemplo", dono: null, data: "2026-11-25", foto: null, resolvido: false }
];

const Dados = {
    objetos() {
        let l = LS.ler("ap_objetos", null);
        if (!l) { l = EXEMPLOS; LS.gravar("ap_objetos", l); }
        return l;
    },
    salvarObjetos(l) { return LS.gravar("ap_objetos", l); },
    usuarios() { return LS.ler("ap_usuarios", []); },
    salvarUsuarios(l) { return LS.gravar("ap_usuarios", l); },
    sessao() { return LS.ler("ap_sessao", null); },
    entrar(u) { LS.gravar("ap_sessao", { nome: u.nome, email: u.email, tel: u.tel || "" }); },
    sair() { localStorage.removeItem("ap_sessao"); }
};


function h(tag, attrs = {}, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
        if (k === "class") e.className = v;
        else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v);
    }
    e.append(...filhos);
    return e;
}

async function hash(texto) {
    if (globalThis.crypto && crypto.subtle) {
        const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
        return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
    }
    return btoa(texto);
}

function reduzirImagem(arquivo, max = 800) {
    return new Promise((ok, erro) => {
        const img = new Image();
        const url = URL.createObjectURL(arquivo);
        img.onload = () => {
            const e = Math.min(1, max / Math.max(img.width, img.height));
            const c = document.createElement("canvas");
            c.width = Math.round(img.width * e);
            c.height = Math.round(img.height * e);
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            URL.revokeObjectURL(url);
            ok(c.toDataURL("image/jpeg", 0.7));
        };
        img.onerror = () => erro(new Error("Imagem inválida"));
        img.src = url;
    });
}

function paginaAtual() {
    return location.pathname.split("/").pop() + location.search;
}

function irParaLogin() {
    location.href = "login.html?volta=" + encodeURIComponent(paginaAtual() || "index.html");
}

function montarMenu() {
    const nav = document.getElementById("menu");
    const s = Dados.sessao();
    nav.replaceChildren(
        h("a", { href: "index.html" }, "Início"),
        h("a", { href: "index.html#objetos" }, "Pesquisar"),
        h("a", { href: "como-funciona.html" }, "Como funciona")
    );
    if (s) {
        nav.append(
            h("span", { class: "ola" }, "Olá, " + s.nome.split(" ")[0]),
            h("a", { href: "#", onclick: e => { e.preventDefault(); Dados.sair(); location.href = "index.html"; } }, "Sair")
        );
    } else {
        nav.append(h("a", { href: "#", onclick: e => { e.preventDefault(); irParaLogin(); } }, "Entrar"));
    }
    montarRodape();
}

function montarRodape() {
    const f = document.querySelector("footer");
    if (!f) return;
    f.replaceChildren(
        h("div", { class: "rodape" },
            h("div", {},
                h("strong", {}, "🔎 Achados & Perdidos"),
                h("p", {}, "Conectamos quem perdeu um objeto com quem encontrou.")),
            h("div", {},
                h("strong", {}, "Criadores"),
                h("p", {}, "Allex Junio"),
                h("p", {}, "Guilherme Silva")),
            h("div", {},
                h("strong", {}, "Navegue"),
                h("p", {}, h("a", { href: "index.html" }, "Início")),
                h("p", {}, h("a", { href: "como-funciona.html" }, "Como funciona")))),
        h("p", { class: "direitos" }, "Achados & Perdidos © 2026. Desenvolvido por Allex Junio e Guilherme Silva."));
}