import { notFound, redirect } from 'next/navigation';
import magazineServerService from '@/lib/services/firebase/magazineServerService';
import { getAuthenticatedAppForUser } from '@/lib/firebase/serverApp';
import MagazineSectionPage from '@/lib/pages/magazine/components/magazine/MagazineSectionPage';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

interface MagazineSectionPageProps {
  params: Promise<{
    id: string;
    section: string;
  }>;
}

export default async function MagazineSection({ params }: MagazineSectionPageProps) {
  const { id, section } = await params;
  
  // Never allow "0" as a section identifier - redirect to main issue page
  if (section === '0') {
    redirect(`/magazine/${id}`);
  }
  
  // Check authentication and get db instance
  const { currentUser, db } = await getAuthenticatedAppForUser();
  
  if (!currentUser || !db) {
    // Redirect to login with message and the specific magazine section URL
    redirect(`/login?redirect=/magazine/${id}/${section}&message=magazine`);
  }
  
  // First try to find by urlId, then fall back to regular id
  let issue = await magazineServerService.getIssueByUrlId(db, id);
  
  if (!issue) {
    // Try regular id as fallback
    issue = await magazineServerService.getIssueById(db, id);
  }

  if (!issue) {
    notFound();
  }

  // Find the section by multiple methods in priority order
  let sectionData = issue.sections.find(s => s.urlSlug === section);
  
  if (!sectionData) {
    // Try to find by type field (e.g., "cover-pro-feature", "maries-corner")
    sectionData = issue.sections.find(s => s.type === section);
  }
  
  if (!sectionData) {
    // Try to find by id field
    sectionData = issue.sections.find(s => s.id === section);
  }
  
  if (!sectionData) {
    // For backward compatibility only - try numeric index but never allow 0
    const sectionIndex = parseInt(section);
    if (!isNaN(sectionIndex) && sectionIndex > 0 && sectionIndex <= issue.sections.length) {
      const targetSection = issue.sections[sectionIndex - 1]; // Adjust for 1-based indexing
      // Redirect to the proper URL using urlSlug or type
      const properSlug = targetSection.urlSlug || targetSection.type || targetSection.id;
      redirect(`/magazine/${issue.urlId || issue.id}/${properSlug}`);
    }
    notFound();
  }
  
  return <MagazineSectionPage issue={issue} section={sectionData} />;
}

// Generate metadata for the page
export async function generateMetadata({ params }: MagazineSectionPageProps) {
  const { id, section } = await params;
  
  // Get authenticated db instance for metadata generation
  const { db } = await getAuthenticatedAppForUser();
  
  // If no db, we can't fetch the issue
  if (!db) {
    return {
      title: 'Magazine Section - Glamlink',
      description: 'Please log in to view this magazine section',
    };
  }
  
  // Try to find by urlId first
  let issue = await magazineServerService.getIssueByUrlId(db, id);
  
  if (!issue) {
    // Try regular id as fallback
    issue = await magazineServerService.getIssueById(db, id);
  }

  if (!issue) {
    return {
      title: 'Section Not Found - Glamlink Magazine',
    };
  }

  // Find the section using same priority as main function
  let sectionData = issue.sections.find(s => s.urlSlug === section);
  
  if (!sectionData) {
    sectionData = issue.sections.find(s => s.type === section);
  }
  
  if (!sectionData) {
    sectionData = issue.sections.find(s => s.id === section);
  }

  if (!sectionData) {
    return {
      title: 'Section Not Found - Glamlink Magazine',
    };
  }

  return {
    title: `${sectionData.title} - ${issue.title} | Glamlink Magazine`,
    description: sectionData.subtitle || `Read ${sectionData.title} in ${issue.title}`,
    openGraph: {
      title: `${sectionData.title} - Glamlink Magazine`,
      description: sectionData.subtitle || `Read ${sectionData.title} in ${issue.title}`,
      type: 'article',
      publishedTime: issue.issueDate,
      images: [
        {
          url: issue.coverImage,
          width: 1200,
          height: 1600,
          alt: issue.coverImageAlt,
        },
      ],
    },
  };
}