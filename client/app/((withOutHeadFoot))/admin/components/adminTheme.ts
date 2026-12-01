// Admin panel light / dark theme. The choice is remembered per browser (localStorage)
// and applied as <html data-admin-theme="...">; admin-theme.css holds the light colours.
export type AdminTheme = "dark" | "light";

const STORAGE_KEY = "admin_theme";

export const readAdminTheme = (): AdminTheme => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
};

export const applyAdminTheme = (theme: AdminTheme | null) => {
  const root = document.documentElement;
  if (theme) root.setAttribute("data-admin-theme", theme);
  else root.removeAttribute("data-admin-theme");
};

export const saveAdminTheme = (theme: AdminTheme) => {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage blocked: the theme still applies for this visit.
  }
  applyAdminTheme(theme);
};
