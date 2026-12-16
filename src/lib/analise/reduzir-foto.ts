// Reduz a foto no próprio aparelho antes do envio: fotos de celular passam fácil do limite
// de tamanho do servidor, e a IA não precisa de mais que isso para reconhecer o prato.
const LADO_MAXIMO = 1600;

export async function reduzirFoto(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/jpeg', 0.85));
    return blob ? new File([blob], 'refeicao.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file; // formato que o navegador não abre: segue o original e o limite decide
  }
}
