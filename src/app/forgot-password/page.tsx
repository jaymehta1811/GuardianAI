import Link from 'next/link';
import ForgotPasswordForm from '@/components/auth/forgot-password-form';
import Logo from '@/components/icons/logo';
import { ChevronLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Logo className="justify-center mb-4" />
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Reset Password
          </h1>
          <p className="text-muted-foreground">
            Enter your email to receive a password reset link.
          </p>
        </div>
        <ForgotPasswordForm />
        <div className="text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to log in
          </Link>
        </div>
      </div>
    </div>
  );
}
