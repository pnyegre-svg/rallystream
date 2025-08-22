
import type { Metadata } from 'next';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ShoppingCart } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Marketplace',
  description: 'Purchase merchandise and event bundles.',
};

const products = [
  {
    id: 'prod_1',
    name: 'RallyStream Official Tee',
    description: 'High-quality cotton tee with the official RallyStream logo.',
    price: '$25.00',
    imageUrl: 'https://placehold.co/600x400.png',
    aiHint: 't-shirt apparel',
  },
  {
    id: 'prod_2',
    name: 'Event Entry + Hat Bundle',
    description: 'Get your entry for Rally Finland and an exclusive event hat.',
    price: '$150.00',
    imageUrl: 'https://placehold.co/600x400.png',
    aiHint: 'cap apparel',
  },
  {
    id: 'prod_3',
    name: 'Official Rally Jacket',
    description: 'Stay warm with this official water-resistant rally jacket.',
    price: '$80.00',
    imageUrl: 'https://placehold.co/600x400.png',
    aiHint: 'jacket apparel',
  },
    {
    id: 'prod_4',
    name: 'RallyStream Sticker Pack',
    description: 'A set of 5 high-quality vinyl stickers for your car or laptop.',
    price: '$10.00',
    imageUrl: 'https://placehold.co/600x400.png',
    aiHint: 'stickers pack',
  },
];

export default function MarketplacePage() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Marketplace</h1>
        <p className="text-muted-foreground">
          Gear up with official merchandise and event bundles.
        </p>
      </header>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <Card key={product.id} className="flex flex-col">
            <CardHeader>
              <div className="relative aspect-video w-full overflow-hidden rounded-t-lg">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                  data-ai-hint={product.aiHint}
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-2">
              <CardTitle>{product.name}</CardTitle>
              <CardDescription>{product.description}</CardDescription>
            </CardContent>
            <CardFooter className="flex items-center justify-between">
              <p className="text-lg font-semibold">{product.price}</p>
              <Button>
                <ShoppingCart className="mr-2" />
                Buy Now
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
