import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import type { CategoryWithCount } from '@/types/api.types';

interface CategoryCardProps {
  category: CategoryWithCount;
}

export function CategoryCard({ category }: CategoryCardProps): React.JSX.Element {
  return (
    <Link href={`/categories/${category.slug}`}>
      <Card className="group overflow-hidden transition-shadow hover:shadow-lg">
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={category.imageUrl ?? '/images/placeholder.png'}
            alt={category.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
            className="object-cover transition-transform group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <CardContent className="absolute bottom-0 left-0 right-0 p-4 text-white">
            <h3 className="font-semibold">{category.name}</h3>
            <p className="text-sm text-white/80">
              {category._count.products} sản phẩm
            </p>
          </CardContent>
        </div>
      </Card>
    </Link>
  );
}
