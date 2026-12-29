const jobs = new Map();

self.onmessage = async (event) => {
  const { id, src, abort } = event.data || {};
  if (abort) {
    jobs.get(id)?.abort();
    return;
  }
  const controller = new AbortController();
  jobs.set(id, controller);
  try {
    const response = await fetch(src, { signal: controller.signal });
    if (!response.ok) {
      self.postMessage({ id, error: true });
      return;
    }
    const blob = await response.blob();
    if (controller.signal.aborted) {
      self.postMessage({ id, error: true, aborted: true });
      return;
    }
    const bitmap = await createImageBitmap(blob);
    if (controller.signal.aborted) {
      bitmap.close();
      self.postMessage({ id, error: true, aborted: true });
      return;
    }
    self.postMessage({ id, bitmap }, [bitmap]);
  } catch (error) {
    self.postMessage({ id, error: true, aborted: error?.name === "AbortError" });
  } finally {
    jobs.delete(id);
  }
};
