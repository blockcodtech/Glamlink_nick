import MagazinePage from '@/lib/pages/magazine/components/MagazinePage';
import magazineService from '@/lib/services/firebase/magazineService';
import { redirect } from 'next/navigation';
import { getAuthenticatedAppForUser } from '@/lib/firebase/serverApp';

// Force dynamic rendering to ensure fresh content
export const dynamic = 'force-dynamic';

export default async function Magazine() {
  // Check authentication
  const { currentUser } = await getAuthenticatedAppForUser();
  
  if (!currentUser) {
    // Redirect to login with message
    redirect('/login?redirect=/magazine/catalog&message=magazine');
  }
  
  // Fetch content server-side for SEO
  let initialContent = undefined;
  
  try {
    initialContent = await magazineService.getMagazineContent();
  } catch (error) {
    console.error('Error fetching magazine content:', error);
    // Component will handle loading state and fetch client-side
  }

  return <MagazinePage initialContent={initialContent} />;
}

// Generate metadata for the page
export async function generateMetadata() {
  return {
    title: 'Magazine - Glamlink',
    description: 'Discover trending beauty professionals, new products, and featured highlights from top brands',
    openGraph: {
      title: 'Magazine - Glamlink',
      description: 'Discover trending beauty professionals, new products, and featured highlights from top brands',
      type: 'website',
    },
  };
}