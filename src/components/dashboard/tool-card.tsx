import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ImagePlaceholder } from '@/lib/placeholder-images';
import { ArrowRight } from 'lucide-react';

interface ToolCardProps {
  title: string;
  description: string;
  href: string;
  image: ImagePlaceholder;
}

export function ToolCard({ title, description, href, image }: ToolCardProps) {
  const isChatTool = href === '/chat' && title !== 'Phishing Detector';

  return (
    <Link href={href} className="group">
      <Card className="h-full overflow-hidden transition-all group-hover:border-primary group-hover:shadow-lg">
        <CardHeader className="p-0">
          <Image
            src={image.imageUrl}
            alt={image.description}
            width={200}
            height={150}
            data-ai-hint={image.imageHint}
            className="w-full h-32 object-cover"
          />
        </CardHeader>
        <CardContent className="p-4">
          <CardTitle className="font-headline text-lg mb-1">{title}</CardTitle>
          <p className="text-sm text-muted-foreground mb-2 h-10">{description}</p>
          <div className="flex items-center text-sm font-semibold text-primary">
            {isChatTool ? 'Go to Chat' : 'Use Tool'} <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
