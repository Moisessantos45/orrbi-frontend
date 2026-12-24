export const useDelayedLoading = (
  loading: Ref<boolean>,
  delayMs = 200,
) => {
  const showLoader = ref(false);
  let timer: ReturnType<typeof setTimeout> | null = null;

  const clearTimer = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  watch(
    loading,
    (isLoading) => {
      clearTimer();
      if (!isLoading) {
        showLoader.value = false;
        return;
      }
      timer = setTimeout(() => {
        showLoader.value = true;
      }, delayMs);
    },
    { immediate: true },
  );

  onBeforeUnmount(clearTimer);

  return showLoader;
};
