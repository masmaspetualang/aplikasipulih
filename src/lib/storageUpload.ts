import { supabase, supabaseAnonKey, supabaseUrl } from '@/lib/supabase';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';

export async function uploadStorageFileWithProgress({ uri, bucket, path, contentType, onProgress }: {
  uri: string; bucket: string; path: string; contentType: string; onProgress: (percent: number) => void;
}) {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const encodedPath = path.split('/').map(encodeURIComponent).join('/');
  const url = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`;
  const headers = {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${session?.access_token ?? supabaseAnonKey}`,
    'Content-Type': contentType,
    'x-upsert': 'false',
  };

  // Expo File.upload reports native byte counts through a bridge that can
  // expose BigInt values on some device builds. Use XHR's numeric progress
  // events and read native local files with Expo File.arrayBuffer instead.
  const body = Platform.OS === 'web'
    ? await (await fetch(uri)).blob()
    : await new File(uri).arrayBuffer();

  await new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', url);
    Object.entries(headers).forEach(([key, value]) => request.setRequestHeader(key, value));
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.min(99, Math.round(event.loaded / event.total * 100)));
    };
    request.onerror = () => reject(new Error('Koneksi terputus saat mengunggah berkas.'));
    request.onabort = () => reject(new Error('Unggahan dibatalkan.'));
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        onProgress(100);
        resolve();
        return;
      }
      try {
        const result = JSON.parse(request.responseText) as { message?: string; error?: string };
        reject(new Error(result.message ?? result.error ?? `Unggah gagal (${request.status}).`));
      } catch {
        reject(new Error(`Unggah gagal (${request.status}).`));
      }
    };
    request.send(body);
  });

  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
