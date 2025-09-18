import Link from 'next/link';
import SignUpForm from '@/components/auth/signup-form';
import Logo from '@/components/icons/logo';

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Logo className="justify-center mb-4" />
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Create an Account
          </h1>
          <p className="text-muted-foreground">
            Join GuardianAI and take control of your digital security.
          </p>
        </div>
        <SignUpForm />
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold text-primary hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
