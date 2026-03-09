'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useSettings } from '@/hooks/useSettings';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { NavLinks } from './NavLinks';
import { CartIcon } from './CartIcon';
import { UserMenu } from './UserMenu';

export function Navbar(): React.JSX.Element {
  const settings = useSettings();
  const isMobile = useIsMobile();

  const logoUrl = settings['general.logo_url'];
  const siteName = settings['general.site_name'] ?? 'Tiệm Bánh';

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {/* Mobile Menu */}
        {isMobile && (
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="mr-2 md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[400px]">
              <nav className="flex flex-col gap-4 mt-8">
                <NavLinks mobile />
              </nav>
            </SheetContent>
          </Sheet>
        )}

        {/* Logo */}
        <Link href="/" className="mr-6 flex items-center space-x-2">
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={siteName}
              width={40}
              height={40}
              className="h-10 w-auto"
            />
          ) : (
            <span className="font-bold text-xl">{siteName}</span>
          )}
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          <NavLinks />
        </nav>

        {/* Right Side */}
        <div className="ml-auto flex items-center space-x-4">
          <CartIcon />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
