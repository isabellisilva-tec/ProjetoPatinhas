(() => {
    const botao = document.getElementById("abrirMenuMobile");
    const menu = document.getElementById("menuNavegacao");
    if (!botao || !menu) return;

    function fecharMenu() {
        menu.classList.remove("menu-aberto");
        botao.setAttribute("aria-expanded", "false");
        botao.setAttribute("aria-label", "Abrir menu de páginas");
    }

    botao.addEventListener("click", () => {
        const vaiAbrir = !menu.classList.contains("menu-aberto");
        menu.classList.toggle("menu-aberto", vaiAbrir);
        botao.setAttribute("aria-expanded", String(vaiAbrir));
        botao.setAttribute("aria-label", vaiAbrir ? "Fechar menu de páginas" : "Abrir menu de páginas");
    });

    document.addEventListener("click", evento => {
        if (evento.target.closest("[data-pagina], [data-ir]")) fecharMenu();
    });

    document.addEventListener("keydown", evento => {
        if (evento.key === "Escape" && menu.classList.contains("menu-aberto")) {
            fecharMenu();
            botao.focus();
        }
    });

    window.addEventListener("resize", () => {
        if (window.matchMedia("(min-width: 901px)").matches) fecharMenu();
    });
})();
