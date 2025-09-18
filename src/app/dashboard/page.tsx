import MainLayout from '@/components/layout/main-layout';
import { SecurityScore } from '@/components/dashboard/security-score';
import { ToolCard } from '@/components/dashboard/tool-card';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const tools = [
  {
    title: 'Live Threat Scanner',
    description: 'Scan your screen in real-time for threats using your camera.',
    href: '/live-threat-scanner',
    imageId: 'dashboard-live-scanner',
  },
  {
    title: 'Password Generator',
    description: 'Create strong, unique passwords to secure your accounts.',
    href: '/password-generator',
    imageId: 'dashboard-password',
  },
  {
    title: 'Phishing Detector',
    description: 'Analyze text or images to detect potential phishing attempts.',
    href: '/chat',
    imageId: 'dashboard-phishing',
  },
  {
    title: 'Vulnerability Scanner',
    description: 'Scan your devices for potential security vulnerabilities.',
    href: '/vulnerability-scanner',
    imageId: 'dashboard-scanner',
  },
  {
    title: 'Privacy Advisor',
    description: 'Get tips to protect your privacy on social platforms.',
    href: '/chat',
    imageId: 'dashboard-privacy',
  },
  {
    title: 'Threat Awareness Hub',
    description: 'Learn about common cybersecurity threats.',
    href: '/awareness-hub',
    imageId: 'dashboard-threats',
  },
];

export default function DashboardPage() {
  const getImage = (id: string) => {
    const img = PlaceHolderImages.find((p) => p.id === id);
    if (!img)
      throw new Error(`Placeholder image with id '${id}' not found.`);
    return img;
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Dashboard
          </h1>
          <p className="text-muted-foreground">
            Welcome to your personal security center.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <SecurityScore />
          </div>
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map((tool) => (
              <ToolCard
                key={tool.title}
                title={tool.title}
                description={tool.description}
                href={tool.href}
                image={getImage(tool.imageId)}
              />
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
