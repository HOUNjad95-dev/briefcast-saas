import { z } from 'zod';

const serverSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

export function getServerEnv() {
  const parsed = serverSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Configuration serveur incomplète : ${parsed.error.issues.map(i => i.path.join('.')).join(', ')}. Consultez .env.example.`);
  }
  return parsed.data;
}

export function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Configuration manquante : ${name}.`);
  return value;
}
