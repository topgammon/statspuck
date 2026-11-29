// Beta bar settings (shared by the bar and the tiny pre-paint script in layout.tsx).
export const BETA_DISMISS_KEY = "sp-beta-dismissed";
export const BETA_HIDE_SCRIPT = `try{if(localStorage.getItem("${BETA_DISMISS_KEY}"))document.documentElement.setAttribute("data-beta-dismissed","1")}catch(e){}`;
