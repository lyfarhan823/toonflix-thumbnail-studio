export const AVAILABLE_FONTS: Array<{ label: string; value: string; category: string }> = [
  { label: 'Bebas Neue', value: 'Bebas Neue', category: 'Display' },
  { label: 'Anton', value: 'Anton', category: 'Display' },
  { label: 'Oswald', value: 'Oswald', category: 'Display' },
  { label: 'Poppins', value: 'Poppins', category: 'Modern' },
  { label: 'Montserrat', value: 'Montserrat', category: 'Modern' },
  { label: 'Inter', value: 'Inter', category: 'Clean' },
  { label: 'Roboto', value: 'Roboto', category: 'Clean' },
  { label: 'Noto Sans', value: 'Noto Sans', category: 'Multilingual' },
  { label: 'Playfair Display', value: 'Playfair Display', category: 'Serif' },
  { label: 'Arial', value: 'Arial', category: 'System' },
];

const loadedCustomFonts = new Set<string>();

export async function loadCustomFont(name: string, dataUrl: string): Promise<string> {
  const safeName = name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9 _-]/g, '').trim() || 'Custom Font';
  if (loadedCustomFonts.has(safeName)) return safeName;

  const res = await fetch(dataUrl);
  const buffer = await res.arrayBuffer();
  const face = new FontFace(safeName, buffer);
  await face.load();
  document.fonts.add(face);
  loadedCustomFonts.add(safeName);
  return safeName;
}

export async function ensureFontReady(fontFamily: string, weight = 700): Promise<void> {
  try {
    await document.fonts.load(`${weight} 48px "${fontFamily}"`);
    await document.fonts.ready;
  } catch {
    // Graceful fallback if offline or font missing
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}
