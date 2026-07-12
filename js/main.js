const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    const menuIsClosed = navMenu.hasAttribute("hidden");

    if (menuIsClosed) {
      navMenu.removeAttribute("hidden");
    } else {
      navMenu.setAttribute("hidden", "");
    }

    menuToggle.classList.toggle("active", menuIsClosed);
    menuToggle.setAttribute("aria-expanded", String(menuIsClosed));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.setAttribute("hidden", "");
      menuToggle.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}


/* CARDS DE TECNOLOGÍA */

const techCards = document.querySelectorAll(".tech-card");

techCards.forEach((card) => {
  card.addEventListener("click", () => {
    if (window.innerWidth <= 850) {
      card.classList.toggle("active");
    }
  });
});


/* CARDS DE CATEGORÍAS */

const categoryCards = document.querySelectorAll(".category-card");

categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    categoryCards.forEach((item) => {
      item.classList.remove("active");
    });

    card.classList.add("active");
  });
});







/* CARDS DE EXPERIENCIA */

const experienceCards = document.querySelectorAll(".experience-card");

experienceCards.forEach((card) => {
  card.addEventListener("click", () => {
    if (window.innerWidth <= 850) {
      const wasActive = card.classList.contains("active");

      experienceCards.forEach((item) => {
        item.classList.remove("active");
      });

      if (!wasActive) {
        card.classList.add("active");
      }
    }
  });
});


/* FLECHAS DEL CARRUSEL DE EXPERIENCIA */

function scrollExperience(direction) {
  const gallery = document.querySelector(".experience-gallery");
  const card = gallery?.querySelector(".experience-card");

  if (!gallery || !card) return;

  gallery.scrollBy({
    left: direction * (card.offsetWidth + 18),
    behavior: "smooth"
  });
}


/* CARRUSEL INFINITO DE TESTIMONIOS */

document.addEventListener("DOMContentLoaded", function () {
  const marquee = document.querySelector(".testimonials-marquee");
  const track = document.querySelector(".testimonials-track");
  const btnLeft = document.querySelector(".testimonials-arrow-left");
  const btnRight = document.querySelector(".testimonials-arrow-right");

  if (!marquee || !track || !btnLeft || !btnRight) {
    console.log("No se encontraron las flechas o el carrusel.");
    return;
  }

  /*
    Desactiva la animación CSS para evitar saltos.
    El movimiento pasa a estar controlado por este JS.
  */

  track.style.animation = "none";
  track.style.transform = "translate3d(0, 0, 0)";
  track.style.willChange = "transform";


  /* GUARDAMOS LAS CARDS ORIGINALES */

  const cardsOriginales = Array.from(
    track.querySelectorAll(".testimonial-card")
  );

  if (!cardsOriginales.length) return;


  /*
    CREAMOS TRES TANDAS EN TOTAL:
    una anterior, una central y una siguiente.
  */

  const fragmentoAnterior = document.createDocumentFragment();
  const fragmentoSiguiente = document.createDocumentFragment();

  cardsOriginales.forEach((card) => {
    const clonAnterior = card.cloneNode(true);
    const clonSiguiente = card.cloneNode(true);

    clonAnterior.setAttribute("aria-hidden", "true");
    clonSiguiente.setAttribute("aria-hidden", "true");

    clonAnterior.classList.add("testimonial-clone");
    clonSiguiente.classList.add("testimonial-clone");

    fragmentoAnterior.appendChild(clonAnterior);
    fragmentoSiguiente.appendChild(clonSiguiente);
  });

  track.prepend(fragmentoAnterior);
  track.appendChild(fragmentoSiguiente);


  /* VARIABLES DEL MOVIMIENTO */

  let anchoTanda = 0;
  let posicion = 0;

  let ultimoTiempo = performance.now();

  let hoverPausado = false;
  let direccionBoton = 0;

  /*
    Velocidad automática.
    Más bajo = más lento.
  */

  const velocidadNormal = 38;

  /*
    Velocidad al mantener apretada una flecha.
    Más bajo = acelera menos.
  */

  const velocidadFlechas = 150;


  /* CALCULA EL ANCHO DE UNA TANDA COMPLETA */

  function calcularAnchoTanda() {
    const estilosTrack = getComputedStyle(track);
    const gap = parseFloat(estilosTrack.columnGap || estilosTrack.gap) || 0;

    anchoTanda = cardsOriginales.reduce((total, card) => {
      return total + card.getBoundingClientRect().width;
    }, 0);

    anchoTanda += gap * cardsOriginales.length;

    /*
      Empezamos mostrando la tanda central.
    */

    posicion = -anchoTanda;

    actualizarPosicion();
  }


  /* MANTIENE EL CARRUSEL DENTRO DEL LOOP */

  function normalizarPosicion() {
    /*
      Si llegamos a la tercera tanda,
      volvemos al mismo punto de la tanda central.
    */

    while (posicion <= -anchoTanda * 2) {
      posicion += anchoTanda;
    }

    /*
      Si retrocedemos hacia la primera tanda,
      volvemos al mismo punto de la tanda central.
    */

    while (posicion >= 0) {
      posicion -= anchoTanda;
    }
  }


  function actualizarPosicion() {
    normalizarPosicion();

    track.style.transform =
      `translate3d(${posicion}px, 0, 0)`;
  }


  /* ANIMACIÓN CONTINUA */

  function animarCarrusel(tiempoActual) {
    const delta = Math.min(
      (tiempoActual - ultimoTiempo) / 1000,
      0.05
    );

    ultimoTiempo = tiempoActual;

    /*
      Si se está apretando una flecha,
      usa la velocidad rápida.

      Si no, continúa con la velocidad automática.
    */

    if (direccionBoton !== 0) {
      posicion +=
        direccionBoton *
        velocidadFlechas *
        delta;

      actualizarPosicion();
    } else if (!hoverPausado) {
      posicion -= velocidadNormal * delta;

      actualizarPosicion();
    }

    requestAnimationFrame(animarCarrusel);
  }


  /* PAUSA CON HOVER EN ESCRITORIO */

  marquee.addEventListener("mouseenter", () => {
    hoverPausado = true;
  });

  marquee.addEventListener("mouseleave", () => {
    hoverPausado = false;
  });


  /* BOTONES: MOUSE Y TOUCH */

  function iniciarMovimiento(event, direccion) {
    event.preventDefault();

    direccionBoton = direccion;

    if (event.pointerId !== undefined) {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
  }


  function detenerMovimiento(event) {
    direccionBoton = 0;

    if (
      event?.pointerId !== undefined &&
      event.currentTarget.hasPointerCapture?.(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }


  /*
    Flecha izquierda:
    mueve las cards hacia la derecha.
  */

  btnLeft.addEventListener("pointerdown", (event) => {
    iniciarMovimiento(event, 1);
  });


  /*
    Flecha derecha:
    mueve las cards hacia la izquierda.
  */

  btnRight.addEventListener("pointerdown", (event) => {
    iniciarMovimiento(event, -1);
  });


  btnLeft.addEventListener("pointerup", detenerMovimiento);
  btnRight.addEventListener("pointerup", detenerMovimiento);

  btnLeft.addEventListener("pointercancel", detenerMovimiento);
  btnRight.addEventListener("pointercancel", detenerMovimiento);

  btnLeft.addEventListener("lostpointercapture", detenerMovimiento);
  btnRight.addEventListener("lostpointercapture", detenerMovimiento);


  /*
    Evita que el navegador seleccione texto
    o haga gestos raros al mantener apretada la flecha.
  */

  btnLeft.style.touchAction = "none";
  btnRight.style.touchAction = "none";
  btnLeft.style.userSelect = "none";
  btnRight.style.userSelect = "none";


  /* INICIO */

  calcularAnchoTanda();
  requestAnimationFrame(animarCarrusel);


  /* RECALCULA EN RESPONSIVE */

  let resizeTimer;

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      calcularAnchoTanda();
    }, 150);
  });
});














document.addEventListener("DOMContentLoaded", () => {

  /* ======================================
     MENÚ MOBILE
  ====================================== */

  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      navMenu.classList.toggle("active");
    });
  }


  /* ======================================
     CARDS DE TECNOLOGÍA
  ====================================== */

  const techCards = document.querySelectorAll(".tech-card");

  techCards.forEach((card) => {
    card.addEventListener("click", () => {
      if (window.innerWidth <= 850) {
        card.classList.toggle("active");
      }
    });
  });


  /* ======================================
     CARDS DE CATEGORÍAS
  ====================================== */

  const categoryCards = document.querySelectorAll(".category-card");

  categoryCards.forEach((card) => {
    card.addEventListener("click", () => {
      categoryCards.forEach((item) => {
        item.classList.remove("active");
      });

      card.classList.add("active");
    });
  });


  /* ======================================
     CARDS DE EXPERIENCIA
  ====================================== */

  const experienceGallery = document.querySelector(".experience-gallery");

  if (experienceGallery) {
    experienceGallery.addEventListener("click", (event) => {
      if (window.innerWidth > 850) return;

      const selectedCard = event.target.closest(".experience-card");

      if (!selectedCard) return;

      const wasActive =
        selectedCard.classList.contains("active");

      const experienceCards =
        experienceGallery.querySelectorAll(".experience-card");

      experienceCards.forEach((card) => {
        card.classList.remove("active");
      });

      if (!wasActive) {
        selectedCard.classList.add("active");
      }
    });
  }


  /* ======================================
     PREGUNTAS FRECUENTES
  ====================================== */

  const faqItems = document.querySelectorAll(".faq-item");
  const faqGrid = document.querySelector(".faq-grid");
  const faqShowMore = document.querySelector(".faq-show-more");

  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");

    if (!question) return;

    question.addEventListener("click", () => {
      const wasActive = item.classList.contains("active");

      faqItems.forEach((faqItem) => {
        faqItem.classList.remove("active");

        const faqButton =
          faqItem.querySelector(".faq-question");

        if (faqButton) {
          faqButton.setAttribute(
            "aria-expanded",
            "false"
          );
        }
      });

      if (!wasActive) {
        item.classList.add("active");

        question.setAttribute(
          "aria-expanded",
          "true"
        );
      }
    });
  });


  /* ======================================
     VER MÁS PREGUNTAS EN MOBILE
  ====================================== */

  if (faqShowMore && faqGrid) {
    faqShowMore.addEventListener("click", () => {
      const isExpanded =
        faqGrid.classList.toggle("show-all");

      faqShowMore.classList.toggle(
        "active",
        isExpanded
      );

      faqShowMore.setAttribute(
        "aria-expanded",
        String(isExpanded)
      );

      const buttonText =
        faqShowMore.querySelector(
          ".faq-show-more-text"
        );

      if (buttonText) {
        buttonText.textContent = isExpanded
          ? "VER MENOS PREGUNTAS"
          : "VER MÁS PREGUNTAS";
      }

      if (!isExpanded) {
        const hiddenFaqs =
          document.querySelectorAll(
            ".faq-mobile-hidden.active"
          );

        hiddenFaqs.forEach((item) => {
          item.classList.remove("active");

          const question =
            item.querySelector(".faq-question");

          if (question) {
            question.setAttribute(
              "aria-expanded",
              "false"
            );
          }
        });
      }
    });
  }

});


/* ======================================
   FLECHAS DEL CARRUSEL DE EXPERIENCIA
====================================== */

function scrollExperience(direction) {
  const gallery =
    document.querySelector(".experience-gallery");

  if (!gallery) return;

  const card =
    gallery.querySelector(".experience-card");

  if (!card) return;

  const gap = 18;
  const distance = card.offsetWidth + gap;

  gallery.scrollBy({
    left: direction * distance,
    behavior: "smooth"
  });
}