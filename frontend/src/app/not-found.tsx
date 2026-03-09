import Link from 'next/link';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound(): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-primary">404</h1>
        <h2 className="mt-4 text-2xl font-semibold">Khong tim thay trang</h2>
        <p className="mt-2 text-muted-foreground">
          Trang ban dang tim kiem khong ton tai hoac da bi xoa.
        </p>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Trang chu
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/san-pham">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Xem san pham
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
