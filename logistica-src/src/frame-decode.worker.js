self.onmessage = async (event) => {
  const { id, blob } = event.data || {};
  try {
    const bitmap = await createImageBitmap(blob);
    self.postMessage({ id, bitmap }, [bitmap]);
  } catch (error) {
    self.postMessage({ id, error: String(error?.message || error) });
  }
};
