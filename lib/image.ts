import { supabaseBrowser } from "@/lib/supabase/browserClient";

// Client-side resize/compress, matching the prototype's compressImageFile() exactly
// (max width 900px, JPEG quality 0.7) — but instead of embedding the result as a
// base64 data URL, it's uploaded to Supabase Storage and the public URL is returned.
function compressImageFile(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("canvas unsupported"));
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("compress failed"))), "image/jpeg", 0.7);
      };
      img.onerror = () => reject(new Error("image decode failed"));
      img.src = ev.target?.result as string;
    };
    reader.onerror = () => reject(new Error("file read failed"));
    reader.readAsDataURL(file);
  });
}

// folder: e.g. 'tours', 'stops', 'hero', 'vehicle', 'reviews' — used both to keep the
// bucket organized and to match the storage RLS policy that scopes 'reviews/' uploads
// to unauthenticated/customer sessions.
export async function uploadImage(file: File, folder: string): Promise<string> {
  const blob = await compressImageFile(file);
  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const supabase = supabaseBrowser();
  const { error } = await supabase.storage.from("images").upload(path, blob, {
    contentType: "image/jpeg",
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from("images").getPublicUrl(path);
  return data.publicUrl;
}
