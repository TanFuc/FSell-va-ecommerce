import Link from 'next/link';
import { useSettings } from '@/hooks/useSettings';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="text-2xl font-bold text-primary">
            VanAnh Bakery
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
