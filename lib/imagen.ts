/**
 * Comprime y redimensiona una imagen en el navegador usando Canvas antes de subirla a Supabase Storage.
 * Reduce archivos de 1-2 MB a < 80 KB manteniendo transparencia PNG (ideal para logos de clubes).
 */
export async function comprimirImagenCliente(
  file: File,
  maxLado = 400,
  calidad = 0.85
): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width <= maxLado && height <= maxLado && file.size < 180 * 1024) {
        resolve(file);
        return;
      }

      if (width > height) {
        if (width > maxLado) {
          height = Math.round((height * maxLado) / width);
          width = maxLado;
        }
      } else if (height > maxLado) {
        width = Math.round((width * maxLado) / height);
        height = maxLado;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      const outputType = file.type === 'image/png' ? 'image/png' : 'image/webp';
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const ext = outputType === 'image/png' ? 'png' : 'webp';
          const nuevoNombre = file.name.replace(/\.[^.]+$/, `.${ext}`);
          resolve(new File([blob], nuevoNombre, { type: outputType }));
        },
        outputType,
        calidad
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };

    img.src = url;
  });
}
