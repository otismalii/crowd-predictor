export type RouteShell = {
  isAuthPage: boolean;
  isAdminPage: boolean;
  showPublicChrome: boolean;
};

/** Resolve shared chrome ownership from the current route. */
export function getRouteShell(pathname: string): RouteShell {
  const isAuthPage = pathname === "/auth"
    || pathname === "/reset-password"
    || pathname.startsWith("/.lovable/");
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");

  return {
    isAuthPage,
    isAdminPage,
    showPublicChrome: !isAuthPage && !isAdminPage,
  };
}
