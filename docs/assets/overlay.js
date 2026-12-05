// 通用浮层：右侧抽屉 / 居中弹窗 / 轻提示。
// 供「分数明细」「模型对比」「分享卡片」共用；支持叠层（对比面板上再开分享卡）。
// 样式见 assets/styles.css 的 .overlay-* 段落。

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function createOverlay({ t }) {
  let root = null;
  const layers = [];

  function ensureRoot() {
    if (root) return root;
    root = document.createElement("div");
    root.className = "overlay-root";
    root.hidden = true;
    document.body.appendChild(root);

    root.addEventListener("mousedown", (event) => {
      // 只有点在最上层遮罩上才关闭，避免误关下层
      const layer = layers[layers.length - 1];
      if (!layer) return;
      if (event.target === layer.backdrop) close();
    });

    document.addEventListener("keydown", (event) => {
      if (!layers.length) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key === "Tab") {
        trapFocus(event, layers[layers.length - 1].panel);
      }
    });

    return root;
  }

  function trapFocus(event, panel) {
    const focusable = [...panel.querySelectorAll(FOCUSABLE_SELECTOR)].filter(
      (node) => node.offsetParent !== null
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function open({ variant = "drawer", size = "md", title, subtitle, body, actions, onClose }) {
    const container = ensureRoot();
    const previouslyFocused = document.activeElement;

    const backdrop = document.createElement("div");
    backdrop.className = "overlay-backdrop";

    const panel = document.createElement("div");
    panel.className = `overlay-panel overlay-panel--${variant} overlay-panel--${size}`;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");

    const head = document.createElement("header");
    head.className = "overlay-head";

    const headMain = document.createElement("div");
    headMain.className = "overlay-head-main";
    if (title) {
      const heading = document.createElement("h2");
      heading.className = "overlay-title";
      heading.textContent = title;
      headMain.appendChild(heading);
      panel.setAttribute("aria-label", title);
    }
    if (subtitle) {
      const sub = document.createElement("p");
      sub.className = "overlay-subtitle";
      sub.textContent = subtitle;
      headMain.appendChild(sub);
    }
    head.appendChild(headMain);

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "overlay-close";
    closeButton.textContent = "×";
    closeButton.setAttribute("aria-label", t("overlay.close"));
    closeButton.addEventListener("click", () => close());
    head.appendChild(closeButton);
    panel.appendChild(head);

    const bodyNode = document.createElement("div");
    bodyNode.className = "overlay-body";
    if (body) bodyNode.appendChild(body);
    panel.appendChild(bodyNode);

    if (Array.isArray(actions) && actions.length) {
      const foot = document.createElement("footer");
      foot.className = "overlay-foot";
      actions.forEach((action) => foot.appendChild(action));
      panel.appendChild(foot);
    }

    container.appendChild(backdrop);
    container.appendChild(panel);
    container.hidden = false;
    document.body.classList.add("overlay-open");

    layers.push({ backdrop, panel, onClose, previouslyFocused });
    closeButton.focus({ preventScroll: true });
    return { panel, body: bodyNode, close };
  }

  function close() {
    const layer = layers.pop();
    if (!layer) return;
    layer.backdrop.remove();
    layer.panel.remove();
    if (typeof layer.onClose === "function") {
      try {
        layer.onClose();
      } catch (error) {
        console.error(error);
      }
    }
    if (layers.length) {
      layers[layers.length - 1].panel
        .querySelector(".overlay-close")
        ?.focus({ preventScroll: true });
    } else {
      root.hidden = true;
      document.body.classList.remove("overlay-open");
      if (layer.previouslyFocused && typeof layer.previouslyFocused.focus === "function") {
        layer.previouslyFocused.focus({ preventScroll: true });
      }
    }
  }

  function closeAll() {
    while (layers.length) close();
  }

  let toastTimer = null;
  function toast(message) {
    if (!message) return;
    let node = document.querySelector(".toast");
    if (!node) {
      node = document.createElement("div");
      node.className = "toast";
      node.setAttribute("role", "status");
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.add("is-visible");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      node.classList.remove("is-visible");
    }, 2600);
  }

  return { open, close, closeAll, toast, isOpen: () => layers.length > 0 };
}

// 浮层里通用的按钮工厂：variant = primary | ghost | danger
export function createOverlayButton(label, { variant = "ghost", onClick, title } = {}) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `overlay-button overlay-button--${variant}`;
  button.textContent = label;
  if (title) {
    button.title = title;
    button.setAttribute("aria-label", title);
  }
  if (typeof onClick === "function") {
    button.addEventListener("click", onClick);
  }
  return button;
}
