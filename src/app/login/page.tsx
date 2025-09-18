import Link from 'next/link';
import LoginForm from '@/components/auth/login-form';
import Logo from '@/components/icons/logo';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Logo className="justify-center mb-4" />
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Welcome Back
          </h1>
          <p className="text-muted-foreground">
            Sign in to access your digital guardian.
          </p>
        </div>
        <LoginForm />
        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link
            href="/signup"
            className="font-semibold text-primary hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
