import { MagazineIssue, MagazineIssueCard } from '../types';
import magazineConfig from '../config/magazines.json';
import issue1 from '../config/issues/2025-08-04.json';
import issue2 from '../config/issues/2025-08-11.json';
import issue3 from '../config/issues/2025-08-18.json';

// Map of issue IDs to their content files (fallback only)
const issueContentMap: Record<string, MagazineIssue> = {
  '2025-08-04': issue1 as MagazineIssue,
  '2025-08-11': issue2 as MagazineIssue,
  '2025-08-18': issue3 as MagazineIssue,
};

class MagazineIssueService {
  // Get all magazine issues for the listing page
  async getAllIssues(): Promise<MagazineIssueCard[]> {
    try {
      // Check if we're on the server or client
      const isServer = typeof window === 'undefined';
      const baseUrl = isServer ? 'http://localhost:3000' : '';
      
      // Try to fetch from API (which reads from Firestore)
      try {
        const response = await fetch(`${baseUrl}/api/magazine/issues`, {
          credentials: 'include', // Include cookies for authentication
        });
        if (response.ok) {
          const issues: MagazineIssue[] = await response.json();
          
          if (Array.isArray(issues) && issues.length > 0) {
            return issues.map((issue: any) => ({
              id: issue.id,
              title: issue.title,
              subtitle: issue.subtitle,
              featuredPerson: issue.featuredPerson,
              featuredTitle: issue.featuredTitle,
              issueNumber: issue.issueNumber,
              issueDate: issue.issueDate,
              coverImage: issue.coverImage,
              coverImageAlt: issue.coverImageAlt,
              description: issue.description,
              featured: issue.featured || false,
              featuredPersonIssueHeight: issue.featuredPersonIssueHeight,
              textPlacement: issue.textPlacement,
            }));
          }
        }
      } catch (apiError) {
        console.log('API fetch failed, falling back to local files');
      }
      
      // Fallback to local config if API fails
      const issues = (magazineConfig as any).issues || [];
      
      // If no issues in config, return mock data
      if (issues.length === 0) {
        return this.getMockIssues();
      }
      
      return issues.map((issue: any) => ({
        id: issue.id,
        title: issue.title,
        subtitle: issue.subtitle,
        featuredPerson: issue.featuredPerson,
        featuredTitle: issue.featuredTitle,
        issueNumber: issue.issueNumber,
        issueDate: issue.issueDate,
        coverImage: issue.coverImage,
        coverImageAlt: issue.coverImageAlt,
        description: issue.description,
        featured: issue.featured || false,
        featuredPersonIssueHeight: issue.featuredPersonIssueHeight,
        textPlacement: issue.textPlacement,
      }));
    } catch (error) {
      console.error('Error fetching magazine issues:', error);
      return this.getMockIssues();
    }
  }

  // Get a specific magazine issue by ID
  async getIssueById(id: string): Promise<MagazineIssue | null> {
    try {
      // Check if we're on the server or client
      const isServer = typeof window === 'undefined';
      const baseUrl = isServer ? 'http://localhost:3000' : '';
      
      // Try to fetch from API (which reads from Firestore)
      try {
        const response = await fetch(`${baseUrl}/api/magazine/issues/${id}`, {
          credentials: 'include', // Include cookies for authentication
        });
        if (response.ok) {
          const issue: MagazineIssue = await response.json();
          if (issue) {
            return issue;
          }
        }
      } catch (apiError) {
        console.log(`API fetch failed for issue ${id}, falling back to local files`);
      }
      
      // Fallback to local files if API fails
      const issueContent = issueContentMap[id];
      if (issueContent) {
        return issueContent;
      }

      // Try to load from dynamic import (for future expansion)
      try {
        const dynamicIssue = await import(`../config/issues/${id}.json`);
        return dynamicIssue.default as MagazineIssue;
      } catch (importError) {
        console.error(`Issue ${id} not found in local files`);
        return null;
      }
    } catch (error) {
      console.error('Error fetching magazine issue:', error);
      return null;
    }
  }

  // Get mock issues for development
  private getMockIssues(): MagazineIssueCard[] {
    return [
      {
        id: '2025-08-04',
        title: 'Summer Glow Edition',
        subtitle: 'Your Guide to Radiant Summer Beauty',
        featuredPerson: 'MELANIE MARKS',
        featuredTitle: 'Founder of Glamlink',
        issueNumber: 1,
        issueDate: '2025-08-04',
        coverImage: '/images/founders_badge.JPG',
        coverImageAlt: 'Glamlink Magazine Issue 1 - Summer Glow Edition',
        description: 'Discover the hottest summer beauty trends, must-have products, and expert tips for achieving that perfect summer glow.',
        featured: true,
      },
      {
        id: '2025-08-11',
        title: 'Beauty Innovation Week',
        subtitle: 'The Future of Beauty Technology',
        featuredPerson: 'LISA WANG',
        featuredTitle: 'Tech Beauty Expert',
        issueNumber: 2,
        issueDate: '2025-08-11',
        coverImage: '/images/founders_badge.JPG',
        coverImageAlt: 'Glamlink Magazine Issue 2 - Beauty Innovation',
        description: 'Explore cutting-edge beauty technology, AI-powered skincare, and the latest innovations transforming the beauty industry.',
        featured: false,
      },
      {
        id: '2025-08-18',
        title: 'Natural Beauty Special',
        subtitle: 'Clean, Green, and Gorgeous',
        featuredPerson: 'MAYA PATEL',
        featuredTitle: 'Environmental Beauty Journalist',
        issueNumber: 3,
        issueDate: '2025-08-18',
        coverImage: '/images/founders_badge.JPG',
        coverImageAlt: 'Glamlink Magazine Issue 3 - Natural Beauty',
        description: 'A deep dive into sustainable beauty, eco-friendly products, and natural ingredients that deliver real results.',
        featured: false,
      },
    ];
  }

  // Format date for display
  formatIssueDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }
}

// Export singleton instance
const magazineIssueService = new MagazineIssueService();
export default magazineIssueService;