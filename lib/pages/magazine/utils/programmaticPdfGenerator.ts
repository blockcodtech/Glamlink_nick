import jsPDF from 'jspdf';
import { MagazineIssue, MagazinePage, MagazineIssueSection } from '../types';

// PDF configuration constants
const PAGE_WIDTH = 210; // A4 width in mm
const PAGE_HEIGHT = 297; // A4 height in mm
const MARGIN_TOP = 20;
const MARGIN_BOTTOM = 20;
const MARGIN_LEFT = 20;
const MARGIN_RIGHT = 20;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;
const MAX_CONTENT_HEIGHT = PAGE_HEIGHT - MARGIN_TOP - MARGIN_BOTTOM;

// Typography settings
const FONT_SIZES = {
  title: 24,
  subtitle: 18,
  heading: 16,
  subheading: 14,
  body: 11,
  caption: 9,
  small: 8
};

const LINE_HEIGHTS = {
  title: 10,
  subtitle: 8,
  heading: 7,
  body: 5,
  caption: 4
};

const COLORS = {
  black: [0, 0, 0],
  gray: [128, 128, 128],
  lightGray: [200, 200, 200],
  glamlinkTeal: [75, 201, 194],
  glamlinkPurple: [147, 51, 234]
};

interface DownloadProgress {
  current: number;
  total: number;
  message: string;
}

/**
 * Strip HTML tags and convert HTML content to plain text
 */
function stripHtml(html: string | undefined): string {
  if (!html) return '';
  
  let text = html;
  
  // Remove script and style elements completely
  text = text.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  text = text.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
  
  // Replace paragraph tags with double newlines
  text = text.replace(/<\/p>/gi, '\n\n');
  text = text.replace(/<p[^>]*>/gi, '');
  
  // Replace break tags with single newlines
  text = text.replace(/<br\s*\/?>/gi, '\n');
  
  // Replace list items with bullets
  text = text.replace(/<li[^>]*>/gi, '• ');
  text = text.replace(/<\/li>/gi, '\n');
  
  // Remove all other HTML tags
  text = text.replace(/<[^>]+>/g, '');
  
  // Decode common HTML entities
  text = text.replace(/&nbsp;/g, ' ');
  text = text.replace(/&amp;/g, '&');
  text = text.replace(/&lt;/g, '<');
  text = text.replace(/&gt;/g, '>');
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/&#039;/g, "'");
  text = text.replace(/&rsquo;/g, "'");
  text = text.replace(/&lsquo;/g, "'");
  text = text.replace(/&rdquo;/g, '"');
  text = text.replace(/&ldquo;/g, '"');
  text = text.replace(/&mdash;/g, '—');
  text = text.replace(/&ndash;/g, '–');
  
  // Clean up extra whitespace
  text = text.replace(/\n{3,}/g, '\n\n');
  text = text.replace(/[ \t]+/g, ' ');
  text = text.trim();
  
  return text;
}

/**
 * Get content text from various possible field names
 */
function getContentText(content: any): string {
  if (!content) return '';
  
  // Try multiple possible field names
  const possibleFields = [
    'body', 'content', 'text', 'description', 'details', 
    'story', 'bio', 'message', 'copy', 'article'
  ];
  
  for (const field of possibleFields) {
    if (content[field] && typeof content[field] === 'string') {
      console.log(`Found content in field: ${field}`);
      return stripHtml(content[field]);
    }
  }
  
  // Log available fields for debugging
  const availableFields = Object.keys(content).filter(key => 
    content[key] && typeof content[key] === 'string'
  );
  if (availableFields.length > 0) {
    console.log('Available text fields in content:', availableFields);
  }
  
  return '';
}

/**
 * PDF Layout Manager - Handles page flow and positioning
 */
class PDFLayoutManager {
  private pdf: jsPDF;
  private currentY: number;
  private currentPage: number;
  
  constructor(pdf: jsPDF) {
    this.pdf = pdf;
    this.currentY = MARGIN_TOP;
    this.currentPage = 1;
  }
  
  /**
   * Check if content fits on current page, add new page if needed
   */
  checkPageBreak(requiredHeight: number): void {
    if (this.currentY + requiredHeight > PAGE_HEIGHT - MARGIN_BOTTOM) {
      this.addNewPage();
    }
  }
  
  /**
   * Add a new page and reset position
   */
  addNewPage(): void {
    this.pdf.addPage();
    this.currentPage++;
    this.currentY = MARGIN_TOP;
    console.log(`Added page ${this.currentPage}`);
  }
  
  /**
   * Get current Y position
   */
  getCurrentY(): number {
    return this.currentY;
  }
  
  /**
   * Set current Y position
   */
  setCurrentY(y: number): void {
    this.currentY = y;
  }
  
  /**
   * Add vertical space
   */
  addSpace(space: number): void {
    this.currentY += space;
  }
  
  /**
   * Get available height on current page
   */
  getAvailableHeight(): number {
    return PAGE_HEIGHT - MARGIN_BOTTOM - this.currentY;
  }
}

/**
 * Content Renderer - Handles text and image rendering
 */
class ContentRenderer {
  private pdf: jsPDF;
  private layout: PDFLayoutManager;
  
  constructor(pdf: jsPDF, layout: PDFLayoutManager) {
    this.pdf = pdf;
    this.layout = layout;
  }
  
  /**
   * Add wrapped text with automatic page breaks
   */
  addWrappedText(
    text: string,
    fontSize: number = FONT_SIZES.body,
    color: number[] = COLORS.black,
    alignment: 'left' | 'center' | 'right' = 'left'
  ): void {
    if (!text) return;
    
    this.pdf.setFontSize(fontSize);
    this.pdf.setTextColor(color[0], color[1], color[2]);
    
    // Calculate line height based on font size
    const lineHeight = fontSize * 0.5;
    
    // Split text to fit width
    const lines = this.pdf.splitTextToSize(text, CONTENT_WIDTH);
    
    // Process each line
    lines.forEach((line: string) => {
      // Check if we need a new page
      this.layout.checkPageBreak(lineHeight);
      
      // Calculate X position based on alignment
      let xPos = MARGIN_LEFT;
      if (alignment === 'center') {
        const textWidth = this.pdf.getTextWidth(line);
        xPos = (PAGE_WIDTH - textWidth) / 2;
      } else if (alignment === 'right') {
        const textWidth = this.pdf.getTextWidth(line);
        xPos = PAGE_WIDTH - MARGIN_RIGHT - textWidth;
      }
      
      // Add the text
      this.pdf.text(line, xPos, this.layout.getCurrentY());
      this.layout.addSpace(lineHeight);
    });
  }
  
  /**
   * Add a heading with proper styling
   */
  addHeading(
    text: string,
    level: 1 | 2 | 3 = 1
  ): void {
    const sizes = {
      1: FONT_SIZES.title,
      2: FONT_SIZES.subtitle,
      3: FONT_SIZES.heading
    };
    
    const spacing = {
      1: 15,
      2: 12,
      3: 10
    };
    
    // Add spacing before heading
    this.layout.addSpace(spacing[level]);
    
    // Add the heading
    this.addWrappedText(text, sizes[level], COLORS.black, 'left');
    
    // Add spacing after heading
    this.layout.addSpace(spacing[level] / 2);
  }
  
  /**
   * Add a paragraph with proper spacing
   */
  addParagraph(text: string): void {
    this.addWrappedText(text, FONT_SIZES.body, COLORS.black);
    this.layout.addSpace(8); // Paragraph spacing
  }
  
  /**
   * Add an image with automatic page break handling
   */
  async addImage(
    imageUrl: string,
    width: number,
    height: number,
    alignment: 'left' | 'center' | 'right' = 'center'
  ): Promise<void> {
    if (!imageUrl) return;
    
    try {
      // Check if image fits on current page
      this.layout.checkPageBreak(height);
      
      // Calculate X position based on alignment
      let xPos = MARGIN_LEFT;
      if (alignment === 'center') {
        xPos = (PAGE_WIDTH - width) / 2;
      } else if (alignment === 'right') {
        xPos = PAGE_WIDTH - MARGIN_RIGHT - width;
      }
      
      // Load image with proxy for Firebase URLs
      const base64 = await this.loadImageWithProxy(imageUrl);
      
      if (base64) {
        // Add the image
        this.pdf.addImage(base64, 'JPEG', xPos, this.layout.getCurrentY(), width, height);
        this.layout.addSpace(height + 10); // Add spacing after image
        console.log(`Added image: ${imageUrl.substring(0, 50)}...`);
      }
    } catch (error) {
      console.error(`Failed to add image ${imageUrl}:`, error);
      // Add placeholder text if image fails
      this.pdf.setFontSize(FONT_SIZES.caption);
      this.pdf.setTextColor(COLORS.gray[0], COLORS.gray[1], COLORS.gray[2]);
      this.pdf.text('[Image unavailable]', MARGIN_LEFT, this.layout.getCurrentY());
      this.layout.addSpace(10);
    }
  }
  
  /**
   * Load image with proxy for Firebase Storage
   */
  private async loadImageWithProxy(imageUrl: string): Promise<string | null> {
    try {
      let fetchUrl = imageUrl;
      
      // Use proxy for Firebase Storage images
      if (imageUrl.includes('firebasestorage.googleapis.com')) {
        console.log(`Using proxy for Firebase image: ${imageUrl.substring(0, 50)}...`);
        fetchUrl = `/api/magazine/image-proxy?url=${encodeURIComponent(imageUrl)}`;
      }
      
      // Fetch the image
      const response = await fetch(fetchUrl);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      // Convert to blob then Base64
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error(`Error loading image ${imageUrl}:`, error);
      return null;
    }
  }
  
  /**
   * Add a horizontal line separator
   */
  addSeparator(): void {
    this.layout.addSpace(5);
    this.pdf.setDrawColor(COLORS.lightGray[0], COLORS.lightGray[1], COLORS.lightGray[2]);
    this.pdf.setLineWidth(0.5);
    this.pdf.line(
      MARGIN_LEFT,
      this.layout.getCurrentY(),
      PAGE_WIDTH - MARGIN_RIGHT,
      this.layout.getCurrentY()
    );
    this.layout.addSpace(10);
  }
  
  /**
   * Add a bullet list
   */
  addBulletList(items: string[]): void {
    if (!items || items.length === 0) return;
    
    this.pdf.setFontSize(FONT_SIZES.body);
    this.pdf.setTextColor(COLORS.black[0], COLORS.black[1], COLORS.black[2]);
    
    items.forEach(item => {
      // Check page break for bullet point
      this.layout.checkPageBreak(10);
      
      // Add bullet
      this.pdf.text('•', MARGIN_LEFT + 5, this.layout.getCurrentY());
      
      // Add text with indent
      const lines = this.pdf.splitTextToSize(item, CONTENT_WIDTH - 15);
      lines.forEach((line: string, index: number) => {
        if (index > 0) {
          this.layout.checkPageBreak(5);
        }
        this.pdf.text(line, MARGIN_LEFT + 15, this.layout.getCurrentY());
        this.layout.addSpace(5);
      });
      
      this.layout.addSpace(3); // Extra space between items
    });
  }
}

/**
 * Section Renderers - Handle specific section types
 */
class SectionRenderer {
  private renderer: ContentRenderer;
  private layout: PDFLayoutManager;
  
  constructor(renderer: ContentRenderer, layout: PDFLayoutManager) {
    this.renderer = renderer;
    this.layout = layout;
  }
  
  /**
   * Render a magazine section based on its type
   */
  async renderSection(section: MagazineIssueSection): Promise<void> {
    console.log(`Rendering section: ${section.title} (${section.type})`);
    
    // Add section title
    this.renderer.addHeading(section.title, 1);
    
    if (section.subtitle) {
      this.renderer.addWrappedText(section.subtitle, FONT_SIZES.subtitle, COLORS.gray, 'left');
      this.layout.addSpace(10);
    }
    
    // Render based on section type
    switch (section.type) {
      case 'featured-story':
      case 'cover-pro-feature':
        await this.renderFeaturedStory(section);
        break;
      case 'product-showcase':
      case 'top-product-spotlight':
        await this.renderProductShowcase(section);
        break;
      case 'provider-spotlight':
        await this.renderProviderSpotlight(section);
        break;
      case 'maries-column':
      case 'maries-corner':
        await this.renderMariesColumn(section);
        break;
      case 'quote-wall':
        await this.renderQuoteWall(section);
        break;
      case 'rising-star':
        await this.renderRisingStar(section);
        break;
      case 'table-of-contents':
        await this.renderTableOfContents(section);
        break;
      case 'whats-new-glamlink':
        await this.renderWhatsNew(section);
        break;
      case 'coin-drop':
        await this.renderCoinDrop(section);
        break;
      case 'glamlink-stories':
        await this.renderGlamlinkStories(section);
        break;
      case 'pro-tips':
        await this.renderProTips(section);
        break;
      case 'top-treatment':
        await this.renderTopTreatment(section);
        break;
      case 'spotlight-city':
        await this.renderSpotlightCity(section);
        break;
      default:
        // Generic rendering for other types
        await this.renderGenericSection(section);
    }
    
    // Add separator after section
    this.renderer.addSeparator();
  }
  
  private async renderFeaturedStory(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    console.log(`Rendering featured story, content type: ${content.type}`);
    
    // Hero image
    if (content.heroImage) {
      await this.renderer.addImage(content.heroImage, CONTENT_WIDTH, 100, 'center');
    }
    
    // Author and read time
    if (content.author || content.readTime) {
      const byline = `${content.author ? `By ${content.author}` : ''}${content.author && content.readTime ? ' • ' : ''}${content.readTime || ''}`;
      this.renderer.addWrappedText(byline, FONT_SIZES.caption, COLORS.gray);
      this.layout.addSpace(10);
    }
    
    // Body text - parse HTML and handle various field names
    const bodyText = getContentText(content);
    if (bodyText) {
      const paragraphs = bodyText.split('\n\n');
      paragraphs.forEach((para: string) => {
        if (para.trim()) {
          this.renderer.addParagraph(para);
        }
      });
    } else {
      console.log('No body text found for featured story');
    }
    
    // Additional images
    if (content.images && content.images.length > 0) {
      for (const img of content.images) {
        await this.renderer.addImage(img.url, CONTENT_WIDTH * 0.8, 80, 'center');
        if (img.caption) {
          this.renderer.addWrappedText(img.caption, FONT_SIZES.caption, COLORS.gray, 'center');
          this.layout.addSpace(10);
        }
      }
    }
  }
  
  private async renderProductShowcase(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    
    if (content.theme) {
      this.renderer.addWrappedText(`Theme: ${content.theme}`, FONT_SIZES.subheading, COLORS.glamlinkTeal);
      this.layout.addSpace(10);
    }
    
    // Render products in a list format
    if (content.products && content.products.length > 0) {
      for (const product of content.products) {
        // Check if product info fits on page
        this.layout.checkPageBreak(60);
        
        // Product name
        this.renderer.addWrappedText(product.name, FONT_SIZES.subheading, COLORS.black);
        
        // Product details
        if (product.brandName) {
          this.renderer.addWrappedText(`Brand: ${product.brandName}`, FONT_SIZES.caption, COLORS.gray);
        }
        if (product.price) {
          this.renderer.addWrappedText(`Price: $${product.price}`, FONT_SIZES.body, COLORS.glamlinkTeal);
        }
        if (product.description) {
          this.renderer.addWrappedText(stripHtml(product.description), FONT_SIZES.body, COLORS.black);
        }
        
        this.layout.addSpace(15);
      }
    }
  }
  
  private async renderProviderSpotlight(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    
    if (content.focusArea) {
      this.renderer.addWrappedText(`Focus: ${content.focusArea}`, FONT_SIZES.subheading, COLORS.glamlinkPurple);
      this.layout.addSpace(10);
    }
    
    // Render providers
    if (content.providers && content.providers.length > 0) {
      for (const provider of content.providers) {
        // Provider name
        this.renderer.addWrappedText(provider.name, FONT_SIZES.subheading, COLORS.black);
        
        // Provider details
        if (provider.specialty) {
          this.renderer.addWrappedText(`Specialty: ${provider.specialty}`, FONT_SIZES.caption, COLORS.gray);
        }
        if (provider.location) {
          this.renderer.addWrappedText(`Location: ${provider.location}`, FONT_SIZES.caption, COLORS.gray);
        }
        if (provider.bio) {
          this.renderer.addWrappedText(stripHtml(provider.bio), FONT_SIZES.body, COLORS.black);
        }
        
        this.layout.addSpace(15);
      }
    }
  }
  
  private async renderMariesColumn(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    console.log(`Rendering Marie's column, type: ${section.type}`);
    
    // Tagline
    if (content.tagline) {
      this.renderer.addWrappedText(stripHtml(content.tagline), FONT_SIZES.subtitle, COLORS.glamlinkPurple, 'center');
      this.layout.addSpace(10);
    }
    
    // Main story
    if (content.mainStory) {
      if (content.mainStory.title) {
        this.renderer.addHeading(stripHtml(content.mainStory.title), 2);
      }
      if (content.mainStory.content) {
        const cleanContent = stripHtml(content.mainStory.content);
        const paragraphs = cleanContent.split('\n\n');
        paragraphs.forEach((para: string) => {
          if (para.trim()) {
            this.renderer.addParagraph(para);
          }
        });
      }
    }
    
    // Column content (for regular Marie's Column) - check various field names
    const columnText = getContentText(content);
    if (columnText && !content.mainStory) { // Don't duplicate if mainStory already rendered
      const paragraphs = columnText.split('\n\n');
      paragraphs.forEach((para: string) => {
        if (para.trim()) {
          this.renderer.addParagraph(para);
        }
      });
    }
    
    // Author signature
    if (content.mainStory?.authorName || content.author) {
      this.layout.addSpace(10);
      this.renderer.addWrappedText(
        content.mainStory?.authorName || content.author,
        FONT_SIZES.body,
        COLORS.black,
        'right'
      );
      if (content.mainStory?.authorTitle || content.authorTitle) {
        this.renderer.addWrappedText(
          content.mainStory?.authorTitle || content.authorTitle,
          FONT_SIZES.caption,
          COLORS.gray,
          'right'
        );
      }
    }
  }
  
  private async renderQuoteWall(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    
    if (content.quotes && content.quotes.length > 0) {
      for (const quote of content.quotes) {
        // Check page break for quote block
        this.layout.checkPageBreak(40);
        
        // Quote text in italics
        this.renderer.addWrappedText(`"${quote.text}"`, FONT_SIZES.body, COLORS.black, 'center');
        
        // Author
        if (quote.author) {
          this.renderer.addWrappedText(`— ${quote.author}`, FONT_SIZES.caption, COLORS.gray, 'center');
        }
        
        this.layout.addSpace(20);
      }
    }
  }
  
  private async renderRisingStar(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    console.log(`Rendering Rising Star section`);
    
    // Star info
    if (content.starName) {
      this.renderer.addHeading(stripHtml(content.starName), 2);
    }
    if (content.title) {
      this.renderer.addWrappedText(stripHtml(content.title), FONT_SIZES.subheading, COLORS.glamlinkTeal);
      this.layout.addSpace(5);
    }
    
    // Main image
    if (content.mainImage) {
      await this.renderer.addImage(content.mainImage, CONTENT_WIDTH * 0.8, 100, 'center');
    }
    
    // Bio/Story - check multiple field names
    const bioText = content.bio ? stripHtml(content.bio) : getContentText(content);
    if (bioText) {
      const paragraphs = bioText.split('\n\n');
      paragraphs.forEach((para: string) => {
        if (para.trim()) {
          this.renderer.addParagraph(para);
        }
      });
    } else {
      console.log('No bio/story text found for Rising Star');
    }
    
    // Achievements
    if (content.achievements && content.achievements.length > 0) {
      this.renderer.addHeading('Achievements', 3);
      this.renderer.addBulletList(content.achievements);
    }
    
    // Techniques
    if (content.techniques && content.techniques.length > 0) {
      this.renderer.addHeading('Signature Techniques', 3);
      for (const technique of content.techniques) {
        this.renderer.addWrappedText(`• ${technique.name}`, FONT_SIZES.body, COLORS.black);
        if (technique.description) {
          this.renderer.addWrappedText(technique.description, FONT_SIZES.caption, COLORS.gray);
        }
        this.layout.addSpace(5);
      }
    }
  }
  
  private async renderTableOfContents(section: MagazineIssueSection): Promise<void> {
    // This will be populated with actual sections
    this.renderer.addWrappedText('Table of Contents', FONT_SIZES.subtitle, COLORS.black, 'center');
    this.layout.addSpace(20);
    
    // Note: The actual TOC should be generated from the magazine sections
    this.renderer.addWrappedText('Contents will be listed here...', FONT_SIZES.body, COLORS.gray, 'center');
  }
  
  private async renderWhatsNew(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    console.log(`Rendering What's New section`);
    
    // Features list
    if (content.features && Array.isArray(content.features)) {
      for (const feature of content.features) {
        if (feature.title) {
          this.renderer.addHeading(stripHtml(feature.title), 3);
        }
        if (feature.description) {
          this.renderer.addWrappedText(stripHtml(feature.description), FONT_SIZES.body, COLORS.black);
        }
        if (feature.image) {
          await this.renderer.addImage(feature.image, CONTENT_WIDTH * 0.7, 60, 'center');
        }
        this.layout.addSpace(10);
      }
    }
    
    // Updates
    if (content.updates && Array.isArray(content.updates)) {
      this.renderer.addHeading('Recent Updates', 3);
      const updateTexts = content.updates.map((u: any) => 
        u.title ? stripHtml(u.title) : (typeof u === 'string' ? stripHtml(u) : '')
      ).filter((t: string) => t);
      this.renderer.addBulletList(updateTexts);
    }
    
    // Fallback to generic text
    const mainText = getContentText(content);
    if (mainText && !content.features && !content.updates) {
      const paragraphs = mainText.split('\n\n');
      paragraphs.forEach((para: string) => {
        if (para.trim()) {
          this.renderer.addParagraph(para);
        }
      });
    }
  }
  
  private async renderCoinDrop(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    console.log(`Rendering Coin Drop section`);
    
    // Rewards
    if (content.rewards && Array.isArray(content.rewards)) {
      this.renderer.addHeading('Available Rewards', 3);
      for (const reward of content.rewards) {
        const rewardText = reward.title || reward.name || (typeof reward === 'string' ? reward : '');
        if (rewardText) {
          this.renderer.addWrappedText(`• ${stripHtml(rewardText)}`, FONT_SIZES.body, COLORS.glamlinkTeal);
          if (reward.coins) {
            this.renderer.addWrappedText(`  Coins: ${reward.coins}`, FONT_SIZES.caption, COLORS.gray);
          }
        }
      }
      this.layout.addSpace(10);
    }
    
    // Challenges
    if (content.challenges && Array.isArray(content.challenges)) {
      this.renderer.addHeading('Challenges', 3);
      for (const challenge of content.challenges) {
        const challengeText = challenge.title || challenge.name || (typeof challenge === 'string' ? challenge : '');
        if (challengeText) {
          this.renderer.addWrappedText(stripHtml(challengeText), FONT_SIZES.body, COLORS.black);
          if (challenge.description) {
            this.renderer.addWrappedText(stripHtml(challenge.description), FONT_SIZES.caption, COLORS.gray);
          }
        }
      }
    }
    
    // Fallback
    const mainText = getContentText(content);
    if (mainText) {
      const paragraphs = mainText.split('\n\n');
      paragraphs.forEach((para: string) => {
        if (para.trim()) {
          this.renderer.addParagraph(para);
        }
      });
    }
  }
  
  private async renderGlamlinkStories(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    console.log(`Rendering Glamlink Stories section`);
    
    // Stories
    if (content.stories && Array.isArray(content.stories)) {
      for (const story of content.stories) {
        if (story.title) {
          this.renderer.addHeading(stripHtml(story.title), 3);
        }
        if (story.author || story.profileName) {
          this.renderer.addWrappedText(`By ${story.author || story.profileName}`, FONT_SIZES.caption, COLORS.gray);
        }
        if (story.content || story.description) {
          this.renderer.addWrappedText(stripHtml(story.content || story.description), FONT_SIZES.body, COLORS.black);
        }
        if (story.image) {
          await this.renderer.addImage(story.image, CONTENT_WIDTH * 0.7, 70, 'center');
        }
        this.layout.addSpace(15);
      }
    }
    
    // Featured stories
    if (content.featuredStories && Array.isArray(content.featuredStories)) {
      this.renderer.addHeading('Featured Stories', 2);
      for (const story of content.featuredStories) {
        if (story.title) {
          this.renderer.addWrappedText(stripHtml(story.title), FONT_SIZES.subheading, COLORS.black);
        }
        if (story.description) {
          this.renderer.addWrappedText(stripHtml(story.description), FONT_SIZES.body, COLORS.black);
        }
        this.layout.addSpace(10);
      }
    }
    
    // Fallback
    const mainText = getContentText(content);
    if (mainText && !content.stories && !content.featuredStories) {
      const paragraphs = mainText.split('\n\n');
      paragraphs.forEach((para: string) => {
        if (para.trim()) {
          this.renderer.addParagraph(para);
        }
      });
    }
  }
  
  private async renderProTips(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    console.log(`Rendering Pro Tips section`);
    
    // Author
    if (content.authorName) {
      this.renderer.addWrappedText(`By ${stripHtml(content.authorName)}`, FONT_SIZES.caption, COLORS.gray);
      if (content.authorTitle) {
        this.renderer.addWrappedText(stripHtml(content.authorTitle), FONT_SIZES.caption, COLORS.gray);
      }
      this.layout.addSpace(10);
    }
    
    // Tips
    if (content.tips && Array.isArray(content.tips)) {
      for (const tip of content.tips) {
        const tipTitle = tip.title || tip.name || (typeof tip === 'string' ? tip : '');
        if (tipTitle) {
          this.renderer.addWrappedText(`• ${stripHtml(tipTitle)}`, FONT_SIZES.body, COLORS.black);
          if (tip.description || tip.content) {
            this.renderer.addWrappedText(stripHtml(tip.description || tip.content), FONT_SIZES.caption, COLORS.gray);
          }
        }
        this.layout.addSpace(5);
      }
    }
    
    // Main content
    const mainText = getContentText(content);
    if (mainText) {
      const paragraphs = mainText.split('\n\n');
      paragraphs.forEach((para: string) => {
        if (para.trim()) {
          this.renderer.addParagraph(para);
        }
      });
    }
  }
  
  private async renderTopTreatment(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    console.log(`Rendering Top Treatment section`);
    
    // Treatment details
    if (content.treatmentName) {
      this.renderer.addHeading(stripHtml(content.treatmentName), 2);
    }
    
    if (content.treatmentType) {
      this.renderer.addWrappedText(`Type: ${stripHtml(content.treatmentType)}`, FONT_SIZES.caption, COLORS.gray);
    }
    
    if (content.duration) {
      this.renderer.addWrappedText(`Duration: ${content.duration}`, FONT_SIZES.caption, COLORS.gray);
    }
    
    if (content.price) {
      this.renderer.addWrappedText(`Price: ${content.price}`, FONT_SIZES.body, COLORS.glamlinkTeal);
    }
    
    this.layout.addSpace(10);
    
    // Benefits
    if (content.benefits && Array.isArray(content.benefits)) {
      this.renderer.addHeading('Benefits', 3);
      const benefitTexts = content.benefits.map((b: any) => 
        typeof b === 'string' ? stripHtml(b) : (b.text || b.description ? stripHtml(b.text || b.description) : '')
      ).filter((t: string) => t);
      this.renderer.addBulletList(benefitTexts);
    }
    
    // Main image
    if (content.mainImage || content.image) {
      await this.renderer.addImage(content.mainImage || content.image, CONTENT_WIDTH * 0.8, 80, 'center');
    }
    
    // Description
    const mainText = getContentText(content);
    if (mainText) {
      const paragraphs = mainText.split('\n\n');
      paragraphs.forEach((para: string) => {
        if (para.trim()) {
          this.renderer.addParagraph(para);
        }
      });
    }
  }
  
  private async renderSpotlightCity(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    console.log(`Rendering Spotlight City section`);
    
    // City info
    if (content.cityName) {
      this.renderer.addHeading(stripHtml(content.cityName), 2);
    }
    
    if (content.cityImage) {
      await this.renderer.addImage(content.cityImage, CONTENT_WIDTH * 0.9, 80, 'center');
    }
    
    // Description
    if (content.description) {
      this.renderer.addWrappedText(stripHtml(content.description), FONT_SIZES.body, COLORS.black);
      this.layout.addSpace(10);
    }
    
    // Top professionals
    if (content.topPros && Array.isArray(content.topPros)) {
      this.renderer.addHeading('Top Professionals', 3);
      for (const pro of content.topPros) {
        if (pro.name) {
          this.renderer.addWrappedText(`• ${stripHtml(pro.name)}`, FONT_SIZES.body, COLORS.black);
          if (pro.specialty) {
            this.renderer.addWrappedText(`  ${stripHtml(pro.specialty)}`, FONT_SIZES.caption, COLORS.gray);
          }
        }
      }
      this.layout.addSpace(10);
    }
    
    // Local events
    if (content.localEvents && Array.isArray(content.localEvents)) {
      this.renderer.addHeading('Upcoming Events', 3);
      for (const event of content.localEvents) {
        if (event.title) {
          this.renderer.addWrappedText(stripHtml(event.title), FONT_SIZES.body, COLORS.black);
          if (event.date) {
            this.renderer.addWrappedText(`Date: ${event.date}`, FONT_SIZES.caption, COLORS.gray);
          }
          if (event.location) {
            this.renderer.addWrappedText(`Location: ${stripHtml(event.location)}`, FONT_SIZES.caption, COLORS.gray);
          }
        }
        this.layout.addSpace(5);
      }
    }
    
    // Main content fallback
    const mainText = getContentText(content);
    if (mainText && !content.description) {
      const paragraphs = mainText.split('\n\n');
      paragraphs.forEach((para: string) => {
        if (para.trim()) {
          this.renderer.addParagraph(para);
        }
      });
    }
  }
  
  private async renderGenericSection(section: MagazineIssueSection): Promise<void> {
    const content = section.content as any;
    console.log(`Rendering generic section type: ${section.type}`);
    console.log('Content keys:', Object.keys(content));
    
    // Try to get main content text using our helper
    const mainText = getContentText(content);
    if (mainText) {
      const paragraphs = mainText.split('\n\n');
      paragraphs.forEach((para: string) => {
        if (para.trim()) {
          this.renderer.addParagraph(para);
        }
      });
    } else {
      // If no text found, log what fields are available
      console.log(`No text content found for section: ${section.title}`);
      console.log('Available fields:', Object.keys(content));
    }
    
    // Handle images if present
    if (content.image) {
      await this.renderer.addImage(content.image, CONTENT_WIDTH * 0.8, 80, 'center');
    }
    
    if (content.images && Array.isArray(content.images)) {
      for (const img of content.images) {
        if (typeof img === 'string') {
          await this.renderer.addImage(img, CONTENT_WIDTH * 0.8, 80, 'center');
        } else if (img.url) {
          await this.renderer.addImage(img.url, CONTENT_WIDTH * 0.8, 80, 'center');
          if (img.caption) {
            this.renderer.addWrappedText(img.caption, FONT_SIZES.caption, COLORS.gray, 'center');
          }
        }
      }
    }
  }
}

/**
 * Main function to generate programmatic PDF
 */
export async function generateProgrammaticPDF(
  issue: MagazineIssue,
  pages: MagazinePage[],
  onProgress?: (progress: DownloadProgress) => void
): Promise<void> {
  try {
    console.log('Starting programmatic PDF generation for issue:', issue.id);
    
    // Initialize PDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    // Initialize layout manager and renderers
    const layout = new PDFLayoutManager(pdf);
    const renderer = new ContentRenderer(pdf, layout);
    const sectionRenderer = new SectionRenderer(renderer, layout);
    
    // Update progress
    if (onProgress) {
      onProgress({
        current: 0,
        total: issue.sections.length + 2, // +2 for cover and TOC
        message: 'Starting PDF generation...'
      });
    }
    
    // Render cover page
    console.log('Rendering cover page...');
    renderer.addHeading(issue.title, 1);
    renderer.addWrappedText(issue.subtitle, FONT_SIZES.subtitle, COLORS.gray, 'center');
    layout.addSpace(20);
    
    if (issue.coverImage) {
      await renderer.addImage(issue.coverImage, CONTENT_WIDTH * 0.9, 120, 'center');
    }
    
    if (issue.description) {
      renderer.addParagraph(issue.description);
    }
    
    if (issue.featuredPerson) {
      layout.addSpace(10);
      renderer.addWrappedText(`Featuring: ${issue.featuredPerson}`, FONT_SIZES.subheading, COLORS.glamlinkTeal, 'center');
    }
    
    renderer.addWrappedText(`Issue #${issue.issueNumber} • ${issue.issueDate}`, FONT_SIZES.caption, COLORS.gray, 'center');
    
    // Update progress
    if (onProgress) {
      onProgress({
        current: 1,
        total: issue.sections.length + 2,
        message: 'Cover page complete...'
      });
    }
    
    // Add new page for content
    layout.addNewPage();
    
    // Render Table of Contents if present
    const tocSection = issue.sections.find(s => s.type === 'table-of-contents');
    if (tocSection) {
      await sectionRenderer.renderSection(tocSection);
      layout.addNewPage();
      
      if (onProgress) {
        onProgress({
          current: 2,
          total: issue.sections.length + 2,
          message: 'Table of contents complete...'
        });
      }
    }
    
    // Render each section
    for (let i = 0; i < issue.sections.length; i++) {
      const section = issue.sections[i];
      
      // Skip TOC as we already rendered it
      if (section.type === 'table-of-contents') continue;
      
      // Update progress
      if (onProgress) {
        onProgress({
          current: i + 2,
          total: issue.sections.length + 2,
          message: `Rendering section ${i + 1} of ${issue.sections.length}...`
        });
      }
      
      // Start each major section on a new page (optional)
      if (i > 0) {
        layout.addNewPage();
      }
      
      // Render the section
      await sectionRenderer.renderSection(section);
    }
    
    // Update progress
    if (onProgress) {
      onProgress({
        current: issue.sections.length + 2,
        total: issue.sections.length + 2,
        message: 'Finalizing PDF...'
      });
    }
    
    // Save the PDF
    const fileName = `glamlink-magazine-${issue.id}-programmatic-${new Date().getTime()}.pdf`;
    pdf.save(fileName);
    
    console.log('Programmatic PDF generated successfully:', fileName);
    
    // Clear progress
    if (onProgress) {
      setTimeout(() => {
        onProgress({
          current: 0,
          total: 0,
          message: ''
        });
      }, 2000);
    }
    
  } catch (error) {
    console.error('Error generating programmatic PDF:', error);
    throw error;
  }
}