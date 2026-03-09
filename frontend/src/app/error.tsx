'use client';

import { useEffect } from 'react';
import { RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps): React.JSX.Element {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-destructive">Oops!</h1>
        <h2 className="mt-4 text-2xl font-semibold">Co loi xay ra</h2>
        <p className="mt-2 text-muted-foreground">
          Xin loi, da co loi xay ra. Vui long thu lai sau.
        </p>
        {error.digest && (
          <p className="mt-2 text-xs text-muted-foreground">
            Ma loi: {error.digest}
          </p>
        )}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Button onClick={reset}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Thu lai
          </Button>
          <Button variant="outline" asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Trang chu
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
