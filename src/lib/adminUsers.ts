import { createClient } from '@supabase/supabase-js';
import { supabase, supabaseAnonKey, supabaseUrl } from '@/lib/supabase';
import type { UserRole } from '@/types/database';

export async function createManagedUser(input: {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  role: Extract<UserRole, 'patient' | 'admin'>;
}) {
  // Isolate registration so it cannot replace the signed-in superadmin session.
  const registrationClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await registrationClient.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: { data: { full_name: input.fullName.trim(), phone: input.phone.trim() } },
  });
  if (error) throw error;
  if (!data.user) throw new Error('Supabase tidak mengembalikan akun pengguna.');

  const { data: updatedProfile, error: profileError } = await supabase
    .from('profiles')
    .update({
      role: input.role,
      full_name: input.fullName.trim(),
      email: input.email.trim(),
      phone: input.phone.trim() || null,
    })
    .eq('id', data.user.id)
    .select('id')
    .maybeSingle();

  if (profileError) throw profileError;
  if (!updatedProfile) {
    throw new Error('Akun dibuat, tetapi role tidak berubah. Pastikan migrasi dan kebijakan RLS superadmin sudah diterapkan.');
  }

  return { userId: data.user.id, confirmationRequired: !data.session };
}
