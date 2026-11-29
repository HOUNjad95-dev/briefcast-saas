import { LoginForm } from '@/components/login-form';
import { DEMO_EMAIL, DEMO_PASSWORD, isDemo } from '@/lib/demo';

export const dynamic = 'force-dynamic';
export default function Login() {
  const demo = isDemo();
  return <LoginForm demo={demo} demoEmail={demo ? DEMO_EMAIL : ''} demoPassword={demo ? DEMO_PASSWORD : ''} />;
}
