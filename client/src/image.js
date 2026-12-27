export function resizeToJpeg(file, maxSize = 800, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    const release = () => URL.revokeObjectURL(url);

    img.onload = () => {
      try {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Could not prepare image");
        context.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => blob ? resolve(blob) : reject(new Error("Could not convert image")),
          "image/jpeg",
          quality
        );
      } catch (error) {
        reject(error);
      } finally {
        release();
      }
    };
    img.onerror = () => {
      release();
      reject(new Error("Could not read image"));
    };
    img.src = url;
  });
}
