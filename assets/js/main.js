document.addEventListener("DOMContentLoaded", () => {
  /* Chat widget */
  const chatToggle = document.querySelector(".chat-toggle");
  const chatPop = document.querySelector(".chat-pop");
  if (chatToggle && chatPop) {
    chatToggle.addEventListener("click", () => {
      chatPop.classList.toggle("is-visible");
    });
    document.addEventListener("click", (e) => {
      if (!chatPop.contains(e.target) && !chatToggle.contains(e.target)) {
        chatPop.classList.remove("is-visible");
      }
    });
  }

  /* Catalog faceted search */
  const catalogGrid = document.querySelector("#catalogGrid");
  if (catalogGrid) {
    const products = [
      {
        name: "Collar Bruma",
        price: 180,
        tags: ["mujer", "collares"],
        talla: "U",
        color: "Dorado",
        oferta: false,
      },
      {
        name: "Anillo Raíz",
        price: 95,
        tags: ["unisex", "anillos"],
        talla: "6-8",
        color: "Plata",
        oferta: true,
      },
      {
        name: "Aretes Lumen",
        price: 120,
        tags: ["mujer", "aretes"],
        talla: "U",
        color: "Negro",
        oferta: false,
      },
    ];

    const state = {
      tags: new Set(),
      talla: "",
      color: "",
      oferta: "",
      search: "",
    };

    const filters = document.querySelectorAll("[data-filter]");
    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.dataset.filter;
        if (state.tags.has(value)) {
          state.tags.delete(value);
          btn.classList.remove("is-active");
        } else {
          state.tags.add(value);
          btn.classList.add("is-active");
        }
        render();
      });
    });

    const searchInput = document.querySelector("#filterSearch");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.search = e.target.value.toLowerCase();
        render();
      });
    }

    ["talla", "color", "oferta"].forEach((key) => {
      const select = document.querySelector(`[data-select='${key}']`);
      if (select) {
        select.addEventListener("change", (e) => {
          state[key] = e.target.value;
          render();
        });
      }
    });

    const render = () => {
      catalogGrid.innerHTML = "";
      const filtered = products.filter((p) => {
        const matchSearch = p.name.toLowerCase().includes(state.search);
        const matchTags =
          state.tags.size === 0 ||
          Array.from(state.tags).every((tag) => p.tags.includes(tag));
        const matchTalla = state.talla ? p.talla === state.talla : true;
        const matchColor = state.color
          ? p.color.toLowerCase() === state.color.toLowerCase()
          : true;
        const matchOferta =
          state.oferta === ""
            ? true
            : state.oferta === "true"
            ? p.oferta
            : !p.oferta;
        return matchSearch && matchTags && matchTalla && matchColor && matchOferta;
      });

      filtered.forEach((p) => {
        const card = document.createElement("article");
        card.className = "product-card fade";
        card.innerHTML = `
          <div class="product-media">
            <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
              <rect x="1" y="1" width="44" height="44" stroke="#b8b8b8" stroke-width="1.2" />
              <path d="M10 30 18 22l8 8 5-5 5 5" stroke="#b8b8b8" stroke-width="1.2" />
              <circle cx="17" cy="15" r="3" stroke="#b8b8b8" stroke-width="1.1" />
            </svg>
          </div>
          <div class="product-body">
            <div class="label">${p.tags.join(" • ")}</div>
            <h3>${p.name}</h3>
            <div class="product-desc">Descripción limpia y centrada</div>
            <div class="muted">$${p.price} USD</div>
            <div class="qty-control" aria-hidden="true">
              <button class="qty-btn" type="button">-</button>
              <div class="qty">1</div>
              <button class="qty-btn" type="button">+</button>
            </div>
            <button class="btn is-ghost add-bag">Agregar a la bolsa</button>
          </div>
        `;
        catalogGrid.appendChild(card);
      });

      if (!filtered.length) {
        catalogGrid.innerHTML =
          '<div class="muted" style="grid-column: 1/-1">Sin resultados. Ajusta los filtros.</div>';
      }

      catalogGrid.querySelectorAll(".add-bag").forEach((btn) => {
        btn.addEventListener("click", () => {
          btn.textContent = "Agregado ✓";
          setTimeout(() => (btn.textContent = "Agregar a la bolsa"), 1400);
        });
      });

      catalogGrid.querySelectorAll(".product-card").forEach((card) => {
        const qtyEl = card.querySelector(".qty");
        card.querySelectorAll(".qty-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            let qty = parseInt(qtyEl.textContent, 10);
            qty = btn.textContent === "+" ? qty + 1 : Math.max(1, qty - 1);
            qtyEl.textContent = qty;
          });
        });
      });
    };

    render();
  }

  /* Login redirections */
  const loginForm = document.querySelector("#loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const role = loginForm.querySelector("input[name='role']:checked")?.value;
      if (role === "emprendedor") {
        window.location.href = "admin.html";
      } else {
        window.location.href = "index.html";
      }
    });
  }

  const registerForm = document.querySelector("#registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      registerForm.reset();
      alert("Cuenta creada. Inicia sesión para continuar.");
    });
  }

  /* Compra page totals + modal */
  const cart = document.querySelector(".cart");
  if (cart) {
    const totalEl = document.querySelector("#grandTotal");
    const subtotalEls = cart.querySelectorAll("[data-subtotal]");
    const modal = document.querySelector("#modal");
    const payBtn = document.querySelector("#payBtn");
    const closeModal = document.querySelector("#closeModal");

    const recalc = () => {
      let total = 0;
      cart.querySelectorAll(".cart-item").forEach((item) => {
        const price = parseFloat(item.dataset.price);
        const qty = parseInt(item.querySelector(".qty")?.textContent || "1", 10);
        const subtotal = price * qty;
        item.querySelector("[data-subtotal]").textContent = `$${subtotal.toFixed(
          2
        )}`;
        total += subtotal;
      });
      if (totalEl) {
        totalEl.textContent = `$${total.toFixed(2)}`;
      }
    };

    cart.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const wrapper = btn.closest(".qty-control");
        const qtyEl = wrapper.querySelector(".qty");
        let qty = parseInt(qtyEl.textContent, 10);
        qty = btn.dataset.action === "plus" ? qty + 1 : Math.max(1, qty - 1);
        qtyEl.textContent = qty;
        recalc();
      });
    });

    recalc();

    if (payBtn && modal) {
      payBtn.addEventListener("click", (e) => {
        e.preventDefault();
        modal.classList.add("is-visible");
      });
    }
    if (closeModal && modal) {
      closeModal.addEventListener("click", () => modal.classList.remove("is-visible"));
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("is-visible");
      });
    }
  }

  /* Admin subtle toggles */
  const adminTabs = document.querySelectorAll("[data-admin-card]");
  adminTabs.forEach((card) => {
    card.addEventListener("mouseenter", () => card.classList.add("fade"));
  });
});
