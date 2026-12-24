export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore();
  const userStore = useUserStore();

  const path =
    to.path.length > 1 && to.path.endsWith("/")
      ? to.path.slice(0, -1)
      : to.path;

  const publicPaths = ["/", "/login", "/register"];
  const isPublicRoute =
    publicPaths.includes(path) ||
    path.startsWith("/forgot-password") ||
    path.startsWith("/confirm-account");

  const requiresAuth =
    !isPublicRoute || to.meta.requiresAuth === true || Boolean(to.meta.roles);

  if (!authStore.authenticated && !authStore.loading) {
    await authStore.getSession();
  }

  if (requiresAuth && !authStore.authenticated) {
    return navigateTo("/login");
  }

  if (!authStore.authenticated) {
    return;
  }

  await userStore.getUser();

  const profileIncomplete =
    authStore.authData?.fullProfile === false && !userStore.dataForm?.id;
  if (profileIncomplete && path !== "/profile") {
    return navigateTo("/profile");
  }

  const isAuthOnlyPage = path === "/login" || path === "/register";
  if (isAuthOnlyPage) {
    return navigateTo(profileIncomplete ? "/profile" : "/");
  }
});
