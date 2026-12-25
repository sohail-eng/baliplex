window.BaliPlex = window.BaliPlex || {};

BaliPlex.devtools = (function () {
  const THRESHOLD_PX = 160;
  const CHECK_MS = 700;

  let open = false;
  let timer = null;
  const listeners = [];

  function isHandheldDevice() {
    const ua = navigator.userAgent || "";
    const mobileUA =
      /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
        ua
      );
    const touchPoints = navigator.maxTouchPoints || 0;
    const hasTouch = touchPoints > 0 || "ontouchstart" in window;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const noHover = window.matchMedia("(hover: none)").matches;
    const narrowViewport = window.matchMedia("(max-width: 1024px)").matches;
    const smallScreen =
      Math.min(window.screen.width || 0, window.screen.height || 0) > 0 &&
      Math.min(window.screen.width || 0, window.screen.height || 0) <= 1024;

    return (
      mobileUA ||
      hasTouch ||
      coarsePointer ||
      noHover ||
      narrowViewport ||
      smallScreen ||
      !window.outerWidth ||
      !window.outerHeight
    );
  }

  function sizeSuggestsOpen() {
    // Phone/tablet browser chrome creates a large outer/inner gap.
    // Only apply the size heuristic on a non-touch desktop.
    if (isHandheldDevice()) return false;

    const widthGap = window.outerWidth - window.innerWidth;
    const heightGap = window.outerHeight - window.innerHeight;
    return widthGap > THRESHOLD_PX || heightGap > THRESHOLD_PX;
  }

  function check() {
    setOpen(sizeSuggestsOpen());
  }

  function setOpen(next) {
    if (open === next) return;
    open = next;
    listeners.forEach(function (listener) {
      try {
        listener(open);
      } catch (error) {
        console.warn(error);
      }
    });
  }

  function isOpen() {
    return open;
  }

  function onChange(listener) {
    if (typeof listener !== "function") return function () {};
    listeners.push(listener);
    listener(open);
    return function () {
      const index = listeners.indexOf(listener);
      if (index >= 0) listeners.splice(index, 1);
    };
  }

  function start() {
    if (timer) return;
    check();
    timer = window.setInterval(check, CHECK_MS);
    window.addEventListener("resize", check);
    window.addEventListener("orientationchange", check);
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    window.removeEventListener("resize", check);
    window.removeEventListener("orientationchange", check);
  }

  return {
    start,
    stop,
    isOpen,
    onChange
  };
})();
