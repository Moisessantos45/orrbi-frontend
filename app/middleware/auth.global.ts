export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore();

  const path =
    to.path.length > 1 && to.path.endsWith("/")
      ? to.path.slice(0, -1)
      : to.path;

  const publicPaths = ["/", "/login", "/register", "/jobs"];
  const isPublicRoute =
    publicPaths.includes(path) ||
    path.startsWith("/jobs/") ||
    path.startsWith("/forgot-password") ||
    path.startsWith("/confirm-account");

  const allowedRoles = Array.isArray(to.meta.roles)
    ? (to.meta.roles as string[]).map((r) => r.toLowerCase())
    : [];

  const requiresAuth =
    !isPublicRoute || to.meta.requiresAuth === true || allowedRoles.length > 0;

  const isAuthOnlyPage = path === "/login" || path === "/register";

  if (!requiresAuth && !isAuthOnlyPage) {
    if (!authStore.authenticated && !authStore.loading) {
      authStore.getSession();
    }
    return;
  }

  if (!authStore.authenticated && !authStore.loading) {
    await authStore.getSession();
  }

  if (requiresAuth && !authStore.authenticated) {
    return navigateTo("/login");
  }

  if (!authStore.authenticated) {
    return;
  }

  if (authStore.publicRoles.length === 0) {
    authStore.getPublicRoles();
  }

  const profileIncomplete =
    authStore.authData?.fullProfile === false &&
    authStore.profileType !== "staff";

  if (profileIncomplete && path !== "/profile") {
    return navigateTo("/profile");
  }

  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(authStore.currentRoleName)
  ) {
    return navigateTo(authStore.defaultHomeRoute);
  }

  if (isAuthOnlyPage) {
    return navigateTo(authStore.defaultHomeRoute);
  }
});
