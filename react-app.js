/* Componentes React que montam as telas completas do Patinhas. */
(function () {
    function carregarScript(arquivo, depois) {
        const script = document.createElement("script");
        script.src = arquivo;
        script.onload = () => depois?.();
        script.onerror = () => console.error(`Não foi possível carregar ${arquivo}.`);
        document.body.append(script);
    }

    if (!window.React || !window.ReactDOM) {
        carregarScript("script.js", () => carregarScript("mobile-menu.js"));
        return;
    }

    const h = React.createElement;
    const original = {
        icones: document.querySelector(".svg-sprite"),
        notificacao: document.getElementById("notificacao"),
        login: document.getElementById("telaLogin"),
        jogo: document.getElementById("telaJogo"),
        recompensa: document.getElementById("recompensaMoedas")
    };
    const headerOriginal = original.jogo?.querySelector(".topo");
    const asideOriginal = original.jogo?.querySelector(".menu-lateral");
    const perfilOriginal = asideOriginal?.querySelector(".perfil-mini");
    const dicaOriginal = asideOriginal?.querySelector(".menu-dica");
    const slotBotaoMenu = original.jogo?.querySelector("#abrirMenuMobile");

    const nomesProps = {
        class: "className", for: "htmlFor", tabindex: "tabIndex", readonly: "readOnly",
        maxlength: "maxLength", minlength: "minLength", autocomplete: "autoComplete",
        colspan: "colSpan", rowspan: "rowSpan", autofocus: "autoFocus", contenteditable: "contentEditable",
        crossorigin: "crossOrigin", srcset: "srcSet", "http-equiv": "httpEquiv", "accept-charset": "acceptCharset",
        viewbox: "viewBox", preserveaspectratio: "preserveAspectRatio", "fill-rule": "fillRule", "clip-rule": "clipRule",
        "clip-path": "clipPath", "stroke-width": "strokeWidth", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin",
        "stroke-dasharray": "strokeDasharray", "stroke-dashoffset": "strokeDashoffset", "stop-color": "stopColor", "stop-opacity": "stopOpacity",
        gradientunits: "gradientUnits", gradienttransform: "gradientTransform", "xlink:href": "xlinkHref"
    };
    const booleanProps = new Set(["checked", "disabled", "multiple", "required", "selected", "hidden", "autofocus", "readonly", "open", "controls", "loop", "muted", "novalidate"]);
    const elementosSemFilhos = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

    function estiloReact(valor) {
        const estilo = {};
        valor.split(";").forEach(regra => {
            const separador = regra.indexOf(":");
            if (separador < 0) return;
            const nome = regra.slice(0, separador).trim();
            const conteudo = regra.slice(separador + 1).trim();
            if (!nome || !conteudo) return;
            const propriedade = nome.startsWith("--")
                ? nome
                : nome.replace(/-([a-z])/g, (_, letra) => letra.toUpperCase());
            estilo[propriedade] = conteudo;
        });
        return estilo;
    }

    function propsDoElemento(elemento) {
        const props = {};
        const tag = elemento.localName.toLowerCase();
        for (const atributo of elemento.attributes) {
            const nome = atributo.name.toLowerCase();
            if (nome === "style") {
                props.style = estiloReact(atributo.value);
                continue;
            }
            if (nome === "selected" || nome.startsWith("on")) continue;
            let propriedade = nomesProps[nome] || nome;
            let valor = atributo.value;
            if (nome === "value" && ["input", "select", "textarea"].includes(tag)) propriedade = "defaultValue";
            if (nome === "checked") propriedade = "defaultChecked";
            if (booleanProps.has(nome)) valor = true;
            props[propriedade] = valor;
        }
        return props;
    }

    function renderizarElemento(elemento, chave) {
        const props = propsDoElemento(elemento);
        props.key = chave;
        const tag = elemento.namespaceURI === "http://www.w3.org/2000/svg"
            ? elemento.localName
            : elemento.localName.toLowerCase();
        if (tag === "textarea") {
            props.defaultValue = elemento.value || elemento.textContent;
            return h(tag, props);
        }
        if (elementosSemFilhos.has(tag)) return h(tag, props);
        const filhos = Array.from(elemento.childNodes)
            .map((filho, indice) => renderizarNo(filho, `${chave}-${indice}`));
        return h(tag, props, ...filhos);
    }

    function renderizarNo(no, chave) {
        if (no.nodeType === Node.TEXT_NODE) return no.textContent;
        if (no.nodeType !== Node.ELEMENT_NODE) return null;

        if (no === original.icones) return h(IconSprite, { node: no, key: chave });
        if (no === original.notificacao) return h(NotificationHost, { node: no, key: chave });
        if (no === original.login) return h(LoginScreen, { node: no, key: chave });
        if (no === original.jogo) return h(GameScreen, { node: no, key: chave });
        if (no === original.recompensa) return h(RewardLayer, { node: no, key: chave });
        if (no === headerOriginal) return h(GameHeader, { node: no, key: chave });
        if (no.classList.contains("layout-jogo")) return h(GameLayout, { node: no, key: chave });
        if (no.classList.contains("conteudo-jogo")) return h(GamePages, { node: no, key: chave });
        if (no.classList.contains("pagina")) return h(ComponentesPagina[no.id] || GamePage, { node: no, key: chave });
        if (no === asideOriginal) return h(NavigationHost, { node: no, key: chave });
        if (no === slotBotaoMenu) return h("div", { id: "reactMobileMenuSlot", style: { display: "contents" }, key: chave });
        return renderizarElemento(no, chave);
    }

    function IconSprite({ node }) { return renderizarElemento(node, "sprite"); }
    function NotificationHost({ node }) { return renderizarElemento(node, "notificacao"); }
    function LoginScreen({ node }) { return renderizarElemento(node, "tela-login"); }
    function GameScreen({ node }) { return renderizarElemento(node, "tela-jogo"); }
    function RewardLayer({ node }) { return renderizarElemento(node, "recompensa"); }
    function GameHeader({ node }) { return renderizarElemento(node, "cabecalho-jogo"); }
    function GameLayout({ node }) { return renderizarElemento(node, "layout-jogo"); }
    function GamePages({ node }) { return renderizarElemento(node, "conteudo-jogo"); }
    function GamePage({ node }) { return renderizarElemento(node, node.id || "pagina"); }

    function criarComponentePagina(nome) {
        function PaginaDoJogo({ node }) { return renderizarElemento(node, node.id); }
        Object.defineProperty(PaginaDoJogo, "name", { value: nome });
        return PaginaDoJogo;
    }

    const ComponentesPagina = {
        "pagina-casa": criarComponentePagina("PaginaCasa"),
        "pagina-cuidados": criarComponentePagina("PaginaCuidados"),
        "pagina-criaturas": criarComponentePagina("PaginaCriaturas"),
        "pagina-meus-animais": criarComponentePagina("PaginaMeusAnimais"),
        "pagina-loja": criarComponentePagina("PaginaLoja"),
        "pagina-inventario": criarComponentePagina("PaginaInventario"),
        "pagina-minigame": criarComponentePagina("PaginaMinigame"),
        "pagina-mapa": criarComponentePagina("PaginaMapa"),
        "pagina-missoes": criarComponentePagina("PaginaMissoes"),
        "pagina-arena": criarComponentePagina("PaginaArena"),
        "pagina-evolucao": criarComponentePagina("PaginaEvolucao"),
        "pagina-identidade": criarComponentePagina("PaginaIdentidade")
    };

    const gruposMenu = [
        { titulo: "MEU MUNDO", paginas: [["criaturas", "🐾", "Catálogo do abrigo"], ["casa", "🏡", "Minha casa"], ["meus-animais", "🐾", "Meus animais"], ["loja", "🛍️", "Lojinha"], ["inventario", "🎒", "Mochila"], ["cuidados", "💗", "Cuidados"]] },
        { titulo: "AVENTURAS", paginas: [["minigame", "☁️", "Céu das Moedas", "NOVO"], ["mapa", "🗺️", "Explorar mapa"], ["missoes", "📋", "Missões"], ["arena", "⚔️", "Arena"], ["evolucao", "✨", "Evolução"]] },
        { titulo: "ABRIGO", paginas: [["identidade", "🎨", "Identidade do abrigo"]] }
    ];

    function MenuItem({ pagina, emoji, nome, etiqueta, ativo, selecionar }) {
        return h("button", {
            className: "item-menu" + (ativo ? " ativo" : ""),
            "data-pagina": pagina,
            "aria-current": ativo ? "page" : undefined,
            type: "button",
            onClick: () => selecionar(pagina)
        },
        h("span", null, emoji), nome,
        etiqueta ? h("span", { className: "menu-novo" }, etiqueta) : null);
    }

    function MenuGroup({ grupo, paginaAtiva, selecionar }) {
        return h(React.Fragment, null,
            h("p", { className: "menu-titulo" }, grupo.titulo),
            ...grupo.paginas.map(([pagina, emoji, nome, etiqueta]) => h(MenuItem, {
                key: pagina, pagina, emoji, nome, etiqueta,
                ativo: paginaAtiva === pagina, selecionar
            }))
        );
    }

    function ResponsiveNavigation() {
        const [paginaAtiva, setPaginaAtiva] = React.useState("casa");
        const [aberto, setAberto] = React.useState(false);
        const [destinoBotao, setDestinoBotao] = React.useState(null);

        React.useEffect(() => {
            setDestinoBotao(document.getElementById("reactMobileMenuSlot"));
            const aoNavegar = evento => {
                if (evento.detail?.pagina) setPaginaAtiva(evento.detail.pagina);
                setAberto(false);
            };
            const aoTeclar = evento => {
                if (evento.key === "Escape") setAberto(false);
            };
            const aoRedimensionar = () => {
                if (window.matchMedia("(min-width: 901px)").matches) setAberto(false);
            };
            document.addEventListener("patinhas:pagina", aoNavegar);
            document.addEventListener("keydown", aoTeclar);
            window.addEventListener("resize", aoRedimensionar);
            return () => {
                document.removeEventListener("patinhas:pagina", aoNavegar);
                document.removeEventListener("keydown", aoTeclar);
                window.removeEventListener("resize", aoRedimensionar);
            };
        }, []);

        function selecionar(pagina) {
            if (typeof window.abrirPagina === "function") window.abrirPagina(pagina);
            setAberto(false);
        }

        const perfil = perfilOriginal ? renderizarElemento(perfilOriginal, "perfil") : null;
        const dica = dicaOriginal ? renderizarElemento(dicaOriginal, "dica") : null;
        const asideProps = asideOriginal ? propsDoElemento(asideOriginal) : {};
        asideProps.id = "menuNavegacao";
        asideProps.className = "menu-lateral" + (aberto ? " menu-aberto" : "");
        asideProps["aria-label"] = "Navegação principal";

        const aside = h("aside", asideProps,
            perfil,
            ...gruposMenu.map(grupo => h(MenuGroup, { key: grupo.titulo, grupo, paginaAtiva, selecionar })),
            dica
        );

        const botao = h("button", {
            id: "abrirMenuMobile",
            className: "botao-menu-mobile",
            type: "button",
            "aria-controls": "menuNavegacao",
            "aria-expanded": aberto,
            "aria-label": aberto ? "Fechar menu de páginas" : "Abrir menu de páginas",
            onClick: () => setAberto(valor => !valor)
        }, h("span", { "aria-hidden": "true" }, aberto ? "✕" : "☰"), h("span", { className: "texto-menu-mobile" }, "Páginas"));

        return h(React.Fragment, null,
            aside,
            destinoBotao ? ReactDOM.createPortal(botao, destinoBotao) : null
        );
    }

    function NavigationHost() {
        return h("div", { id: "reactNavigationSlot", style: { display: "contents" } });
    }

    function PatinhasApp() {
        React.useEffect(() => {
            const navigationSlot = document.getElementById("reactNavigationSlot");
            if (navigationSlot) ReactDOM.createRoot(navigationSlot).render(h(ResponsiveNavigation));
            carregarScript("script.js");
        }, []);

        const partes = [original.icones, original.notificacao, original.login, original.jogo, original.recompensa];
        return h(React.Fragment, null, ...partes.map((parte, indice) => parte ? renderizarNo(parte, `parte-${indice}`) : null));
    }

    const raiz = document.createElement("div");
    raiz.id = "patinhas-react-root";
    raiz.style.display = "contents";
    document.body.replaceChildren(raiz);
    ReactDOM.createRoot(raiz).render(h(PatinhasApp));
})();
