
document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       1. FILTRES DES PROJETS
    ===================================== */

    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const selectedFilter = button.dataset.filter;

            filterButtons.forEach((btn) => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            projectCards.forEach((card) => {
                const category = card.dataset.category;
                const shouldDisplay =
                    selectedFilter === "all" ||
                    category === selectedFilter;

                card.hidden = !shouldDisplay;
            });
        });
    });


    /* =====================================
       2. MENU MOBILE
    ===================================== */

    const menuToggle = document.querySelector(".menu-toggle");
    const navMenu = document.querySelector(".nav-menu");

    if (menuToggle && navMenu) {

        menuToggle.addEventListener("click", () => {
            const isOpen = navMenu.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Fermer le menu" : "Ouvrir le menu"
            );

            menuToggle.textContent = isOpen ? "×" : "☰";
        });

        navMenu.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.setAttribute("aria-label", "Ouvrir le menu");
                menuToggle.textContent = "☰";
            });
        });
    }


    /* =====================================
       3. ÉLÉMENTS DE LA GALERIE
    ===================================== */

    const modal = document.getElementById("projectGallery");
    const dialog = modal?.querySelector(".gallery-dialog");
    const viewer = document.getElementById("galleryViewer");
    const caption = document.getElementById("galleryCaption");
    const title = document.getElementById("galleryTitle");
    const counter = document.getElementById("galleryCounter");
    const dotsContainer = document.getElementById("galleryDots");

    const previousButton = modal?.querySelector(".gallery-prev");
    const nextButton = modal?.querySelector(".gallery-next");

    if (
        !modal ||
        !dialog ||
        !viewer ||
        !caption ||
        !title ||
        !counter ||
        !dotsContainer
    ) {
        console.error("La structure HTML de la galerie est incomplète.");
        return;
    }

    let currentItems = [];
    let currentIndex = 0;
    let previousFocus = null;


    /* =====================================
       4. AFFICHER UN MÉDIA
    ===================================== */

    function renderMedia() {

        if (!currentItems.length) return;

        const item = currentItems[currentIndex];

        // Arrêter et supprimer le média précédent
        viewer.replaceChildren();

        // Légende et compteur
        caption.textContent = item.caption || "";
        counter.textContent =
            `${currentIndex + 1} / ${currentItems.length}`;

        // Créer l'image ou la vidéo
        if (item.type === "video") {

            const video = document.createElement("video");

            video.src = item.src;
            video.controls = true;
            video.autoplay = true;
            video.playsInline = true;
            video.preload = "metadata";

            video.addEventListener("error", () => {
                showMediaError();
            });

            viewer.appendChild(video);

            // La lecture automatique peut être refusée
            // par le navigateur : les commandes restent disponibles.

        } else {

            const image = document.createElement("img");

            image.src = item.src;
            image.alt = item.caption || "Image du projet";

            image.addEventListener("error", () => {
                showMediaError();
            });

            viewer.appendChild(image);
        }

        // Mettre à jour les points de navigation
        updateDots();
    }


    function showMediaError() {

        viewer.replaceChildren();

        const message = document.createElement("p");
        message.className = "gallery-error";
        message.textContent =
            "Impossible de charger ce média. Vérifie le chemin du fichier.";

        viewer.appendChild(message);
    }


    /* =====================================
       5. POINTS DE NAVIGATION
    ===================================== */

    function updateDots() {

        dotsContainer.replaceChildren();

        currentItems.forEach((item, index) => {

            const dot = document.createElement("button");

            dot.type = "button";
            dot.className = "gallery-dot";

            dot.setAttribute(
                "aria-label",
                `Afficher le média ${index + 1}`
            );

            dot.setAttribute(
                "aria-current",
                index === currentIndex ? "true" : "false"
            );

            if (index === currentIndex) {
                dot.classList.add("active");
            }

            dot.addEventListener("click", () => {
                currentIndex = index;
                renderMedia();
            });

            dotsContainer.appendChild(dot);
        });
    }


    /* =====================================
       6. NAVIGATION PRÉCÉDENT / SUIVANT
    ===================================== */

    function showNext() {

        if (!currentItems.length) return;

        currentIndex =
            (currentIndex + 1) % currentItems.length;

        renderMedia();
    }


    function showPrevious() {

        if (!currentItems.length) return;

        currentIndex =
            (currentIndex - 1 + currentItems.length) %
            currentItems.length;

        renderMedia();
    }


    previousButton?.addEventListener("click", showPrevious);
    nextButton?.addEventListener("click", showNext);


    /* =====================================
       7. RÉCUPÉRER LES MÉDIAS D'UN PROJET
    ===================================== */

    function getProjectMedia(projectCard) {

        const gallery = projectCard.querySelector(
            ".project-gallery-data"
        );

        if (!gallery) return [];

        return Array.from(
            gallery.querySelectorAll(".gallery-item")
        ).map((element) => ({
            type: element.dataset.type || "image",
            src: element.dataset.src,
            caption: element.dataset.caption || ""
        })).filter((item) => item.src);
    }


    /* =====================================
       8. OUVRIR LA GALERIE
    ===================================== */

    function openGallery(projectCard, startIndex = 0) {

        const items = getProjectMedia(projectCard);

        if (!items.length) {
            console.warn("Aucun média trouvé pour ce projet.");
            return;
        }

        currentItems = items;

        currentIndex = Math.max(
            0,
            Math.min(startIndex, currentItems.length - 1)
        );

        previousFocus = document.activeElement;

        // Récupérer le titre du projet
        const projectTitle = projectCard.querySelector("h3");

        title.textContent = projectTitle
            ? projectTitle.textContent.trim()
            : "Galerie du projet";

        // Afficher la modale
        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        renderMedia();

        // Donner le focus à la fenêtre
        dialog.focus();
    }


    /* =====================================
       9. CLIC SUR UNE COUVERTURE
    ===================================== */

    document.querySelectorAll(
        ".project-image[data-gallery-trigger]"
    ).forEach((cover) => {

        const projectCard = cover.closest(".project-card");

        if (!projectCard) return;

        cover.addEventListener("click", () => {
            openGallery(projectCard, 0);
        });

        // Permet aussi l'ouverture avec Entrée ou Espace
        cover.addEventListener("keydown", (event) => {

            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openGallery(projectCard, 0);
            }
        });
    });


    /* =====================================
       10. BOUTON VOIR LA DÉMONSTRATION
    ===================================== */

    document.querySelectorAll("[data-open-demo]").forEach((button) => {

        button.addEventListener("click", () => {

            const projectCard = button.closest(".project-card");

            if (!projectCard) return;

            const items = getProjectMedia(projectCard);

            // Chercher le premier média vidéo
            const videoIndex = items.findIndex(
                (item) => item.type === "video"
            );

            if (videoIndex === -1) {
                console.warn("Aucune vidéo trouvée pour ce projet.");
                return;
            }

            openGallery(projectCard, videoIndex);
        });
    });


    /* =====================================
       11. FERMER LA GALERIE
    ===================================== */

    function closeGallery() {

        if (!modal.classList.contains("is-open")) return;

        // Supprimer le média pour arrêter toute lecture vidéo
        viewer.replaceChildren();

        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        currentItems = [];
        currentIndex = 0;

        // Rendre le focus à l'élément précédent
        if (previousFocus && typeof previousFocus.focus === "function") {
            previousFocus.focus();
        }
    }


    modal.querySelectorAll("[data-gallery-close]").forEach((element) => {
        element.addEventListener("click", closeGallery);
    });


    /* =====================================
       12. RACCOURCIS CLAVIER
    ===================================== */

    document.addEventListener("keydown", (event) => {

        const galleryIsOpen = modal.classList.contains("is-open");

        if (!galleryIsOpen) return;

        if (event.key === "Escape") {
            closeGallery();
        }

        if (event.key === "ArrowRight") {
            event.preventDefault();
            showNext();
        }

        if (event.key === "ArrowLeft") {
            event.preventDefault();
            showPrevious();
        }

        // Garder le focus dans la fenêtre modale
        if (event.key === "Tab") {

            const focusableElements = dialog.querySelectorAll(
                'button:not([disabled]), video[controls], [tabindex="0"]'
            );

            if (!focusableElements.length) {
                event.preventDefault();
                dialog.focus();
                return;
            }

            const firstElement = focusableElements[0];
            const lastElement =
                focusableElements[focusableElements.length - 1];

            if (
                event.shiftKey &&
                document.activeElement === firstElement
            ) {
                event.preventDefault();
                lastElement.focus();
            } else if (
                !event.shiftKey &&
                document.activeElement === lastElement
            ) {
                event.preventDefault();
                firstElement.focus();
            }
        }
    });

});
