import { CertifiedProvider, Product } from '@/lib/pages/brand/types';

// Image type that supports both string URLs and objects with crop data
export type ImageFieldType = string | {
  url: string;
  originalUrl?: string;
  cropData?: any;
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  objectPositionX?: number;
  objectPositionY?: number;
};

// Extended types for magazine content that include brand information
export interface MagazineProvider extends CertifiedProvider {
  brandName: string;
  brandId: string;
}

export interface MagazineProduct extends Product {
  brandName: string;
  brandId: string;
}

// Magazine content structure
export interface MagazineContent {
  trendingProviders: MagazineProvider[];
  newProducts: MagazineProduct[];
  productHighlights: MagazineProduct[];
}

// Section configuration
export interface MagazineSection {
  title: string;
  subtitle: string;
  viewAllLink?: string;
  viewAllText?: string;
}

// Magazine page props
export interface MagazinePageProps {
  initialContent?: MagazineContent;
}

// Section component props
export interface TrendingProfilesProps {
  providers: MagazineProvider[];
  isLoading?: boolean;
}

export interface NewProductsProps {
  products: MagazineProduct[];
  isLoading?: boolean;
}

export interface ProductHighlightsProps {
  products: MagazineProduct[];
  isLoading?: boolean;
}

// Card component props
export interface MagazineProviderCardProps {
  provider: MagazineProvider;
}

export interface MagazineProductCardProps {
  product: MagazineProduct;
  isHighlight?: boolean;
}

// Section identifiers
export type MagazineSectionId = 
  | 'trending-profiles' 
  | 'new-products' 
  | 'product-highlights'
  | 'beauty-lab'
  | 'ugc-spotlight'
  | 'beauty-box'
  | 'gen-z-trends'
  | 'ai-advisor'
  | 'sustainable'
  | 'investment'
  | 'live-commerce'
  | 'science'
  | 'multi-gen';

// Section metadata
export interface SectionConfig {
  id: MagazineSectionId;
  title: string;
  description: string;
  icon: string;
  businessValue: string;
}

// Filter state
export interface FilterState {
  selectedSections: MagazineSectionId[];
  maxSections: number;
}

// New section data types
export interface ClinicalTrial {
  id: string;
  productName: string;
  productId: string;
  brandName: string;
  brandId: string;
  duration: string;
  participants: number;
  results: {
    metric: string;
    improvement: string;
    timeframe: string;
  }[];
  dermatologistReview?: string;
  beforeAfterImages?: {
    before: string;
    after: string;
  };
  clinicalRating: number;
}

export interface UserGeneratedContent {
  id: string;
  userId: string;
  userName: string;
  userImage: string;
  contentType: 'review' | 'video' | 'transformation' | 'tutorial';
  title: string;
  content: string;
  mediaUrl?: string;
  productIds: string[];
  likes: number;
  comments: number;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface BeautyBoxSubscription {
  id: string;
  name: string;
  price: number;
  frequency: 'monthly' | 'quarterly' | 'bi-annual';
  description: string;
  includedBrands: string[];
  productCount: number;
  personalizationLevel: 'basic' | 'advanced' | 'ai-powered';
  benefits: string[];
  image: string;
}

export interface YouthTrendItem {
  id: string;
  name: string;
  category: string;
  price: number;
  trendingOn: string[]; // ['tiktok', 'instagram', 'youtube']
  ageGroup: 'gen-alpha' | 'gen-z' | 'both';
  viralityScore: number;
  dupeFor?: string; // luxury product it's a dupe for
  image: string;
  brandName: string;
  brandId: string;
}

export interface SustainableProduct extends Product {
  sustainabilityScore: number;
  ecoFeatures: string[];
  carbonFootprint: string;
  refillable: boolean;
  packaging: string;
  certifications: string[];
  brandName: string;
  brandId: string;
}

export interface BeautyInvestment {
  productId: string;
  productName: string;
  price: number;
  costPerUse: number;
  longevityDays: number;
  roi: string;
  comparisons: {
    alternativeName: string;
    alternativePrice: number;
    savingsPerYear: number;
  }[];
}

export interface LiveCommerceEvent {
  id: string;
  title: string;
  hostName: string;
  hostImage: string;
  startTime: string;
  duration: string;
  productIds: string[];
  viewerCount: number;
  discountPercentage: number;
  status: 'upcoming' | 'live' | 'ended';
  streamUrl?: string;
}

// Extended magazine content to include all sections
export interface ExtendedMagazineContent extends MagazineContent {
  clinicalTrials?: ClinicalTrial[];
  userContent?: UserGeneratedContent[];
  beautyBoxes?: BeautyBoxSubscription[];
  youthTrends?: YouthTrendItem[];
  sustainableProducts?: SustainableProduct[];
  investments?: BeautyInvestment[];
  liveEvents?: LiveCommerceEvent[];
  // AI advisor data would be interactive, not static
  // Science content would be educational articles
  // Multi-gen would use existing product data with age filters
}

// Magazine Issue Types
export interface MagazineIssue {
  id: string;
  urlId?: string; // URL-friendly identifier (e.g., "issue-1")
  title: string;
  subtitle: string;
  featuredPerson?: string;
  featuredTitle?: string;
  issueNumber: number;
  issueDate: string; // YYYY-MM-DD format
  coverImage: string;
  coverImageAlt: string;
  coverBackgroundImage?: string; // Full cover image with text already included
  useCoverBackground?: boolean; // Flag to use background image instead of text overlays
  coverDisplayMode?: 'html' | 'background'; // Which cover to display on public page
  description: string;
  editorNote?: string;
  coverQuote?: string; // HTML supported quote text for cover
  coverQuotePosition?: 'in-image' | 'above-description'; // Where to display the quote
  featured: boolean;
  visible?: boolean; // Controls whether issue is shown on public pages (defaults to true)
  pdfUrl?: string; // URL to uploaded PDF file in Firebase Storage
  sections: MagazineIssueSection[];
}

// Background configuration for sections with multiple areas
export interface SectionBackgroundConfig {
  main?: string;           // Main/outer wrapper background (color, gradient, or Tailwind class)
  [key: string]: string | undefined; // Allow any sub-section backgrounds
}

export interface MagazineIssueSection {
  id: string;
  urlSlug?: string; // URL-friendly slug for this section (e.g., "from-the-treatment-room")
  type: 'featured-story' | 'product-showcase' | 'provider-spotlight' | 'trend-report' | 'beauty-tips' | 'transformation' | 'catalog-section' | 'founder-story' | 'table-of-contents' | 'cover-pro-feature' | 'whats-new-glamlink' | 'top-treatment' | 'top-product-spotlight' | 'maries-column' | 'maries-corner' | 'coin-drop' | 'glamlink-stories' | 'spotlight-city' | 'pro-tips' | 'event-roundup' | 'whats-hot-whats-out' | 'quote-wall' | 'rising-star' | 'magazine-closing';
  title: string;
  subtitle?: string;
  content: MagazineIssueSectionContent;
  backgroundColor?: string | SectionBackgroundConfig; // Background color(s) for the section
}

// Base styling interface for all sections
export interface BaseSectionStyling {
  // Header layout preset
  headerLayout?: 'layout1' | 'layout2' | 'layout3' | 'custom';
  
  // Title styling
  titleFontSize?: string;
  titleFontFamily?: string;
  titleFontWeight?: string;
  titleAlignment?: 'left' | 'center' | 'right';
  titleColor?: string;
  
  // Subtitle styling
  subtitleFontSize?: string;
  subtitleFontFamily?: string;
  subtitleFontWeight?: string;
  subtitleAlignment?: 'left' | 'center' | 'right';
  subtitleColor?: string;
  
  // Subtitle 2 content and styling
  subtitle2?: string;
  subtitle2FontSize?: string;
  subtitle2FontFamily?: string;
  subtitle2FontWeight?: string;
  subtitle2Alignment?: 'left' | 'center' | 'right';
  subtitle2Color?: string;
  
  // Body text styling
  bodyFontSize?: string;
  bodyFontFamily?: string;
  bodyFontWeight?: string;
  bodyLineHeight?: string;
  bodyColor?: string;
}

export type MagazineIssueSectionContent = 
  | FeaturedStoryContent
  | ProductShowcaseContent
  | ProviderSpotlightContent
  | TrendReportContent
  | BeautyTipsContent
  | TransformationContent
  | CatalogSectionContent
  | FounderStoryContent
  | TableOfContentsContent
  | CoverProFeatureContent
  | WhatsNewGlamlinkContent
  | TopTreatmentContent
  | TopProductSpotlightContent
  | MariesColumnContent
  | MariesCornerContent
  | CoinDropContent
  | GlamlinkStoriesContent
  | SpotlightCityContent
  | ProTipsContent
  | EventRoundUpContent
  | WhatsHotWhatsOutContent
  | QuoteWallContent
  | RisingStarContent
  | MagazineClosingContent;

export interface FeaturedStoryContent extends BaseSectionStyling {
  type: 'featured-story';
  heroImage: string;
  heroImageAlt: string;
  author?: string;
  readTime?: string;
  body: string;
  images?: { url: string; caption?: string; alt: string }[];
}

export interface FounderStoryContent extends BaseSectionStyling {
  type: 'founder-story';
  founderName: string;
  founderTitle: string;
  founderImage: string;
  companyName: string;
  companyLogo?: string;
  story: string;
  keyAchievements?: string[];
  quote?: string;
  socialLinks?: {
    instagram?: string;
    linkedin?: string;
    website?: string;
  };
  images?: { url: string; caption?: string; alt: string }[];
}

export interface ProductShowcaseContent extends BaseSectionStyling {
  type: 'product-showcase';
  products: MagazineProduct[];
  theme?: string; // e.g., "Summer Essentials", "Anti-Aging Heroes"
}

export interface ProviderSpotlightContent extends BaseSectionStyling {
  type: 'provider-spotlight';
  providers: MagazineProvider[];
  focusArea?: string; // e.g., "Rising Stars", "Master Technicians"
}

export interface TrendReportContent extends BaseSectionStyling {
  type: 'trend-report';
  trends: {
    name: string;
    description: string;
    image?: string;
    products?: string[]; // Product IDs
    popularity: 'emerging' | 'trending' | 'viral';
  }[];
}

export interface BeautyTipsContent extends BaseSectionStyling {
  type: 'beauty-tips';
  tips: {
    title: string;
    description: string;
    image?: string;
    products?: string[]; // Product IDs
    difficulty: 'beginner' | 'intermediate' | 'advanced';
  }[];
}

export interface TransformationContent extends BaseSectionStyling {
  type: 'transformation';
  transformations: {
    id: string;
    title: string;
    beforeImage: string;
    afterImage: string;
    timeframe: string;
    products: string[]; // Product IDs
    provider?: string; // Provider ID
    testimonial?: string;
  }[];
}

export interface TableOfContentsContent extends BaseSectionStyling {
  type: 'table-of-contents';
  body: string; // Empty string, as TOC is generated from issue sections
}

// New Glamlink Edit section types
export interface RisingStarContent extends BaseSectionStyling {
  type: 'rising-star';
  starName: string;
  starTitle?: string;
  starImage?: ImageFieldType;
  starImageHeight?: string; // Custom height for profile image (px, vh, em, etc.)
  bio: string;
  contentTitle?: string; // Title for main content section
  content: string; // Rich HTML content
  quote?: string;
  quoteAuthor?: string;
  quoteOverImage?: boolean; // Display quote overlaid on star image
  photoGallery?: {
    title?: string;
    images: Array<{
      url: ImageFieldType;
      alt: string;
      caption?: string;
    }>;
  };
  accoladesTitle?: string; // Title for the accolades section
  accolades?: (string | {
    title: string;
    description?: string;
    icon?: string;
  })[];
  socialLinks?: {
    instagram?: string | { url: string; label?: string };
    website?: string | { url: string; label?: string };
    glamlinkProfile?: string | { url: string; label?: string };
  };
}

export interface CoverProFeatureContent extends BaseSectionStyling {
  type: 'cover-pro-feature';
  coverImage: ImageFieldType;
  coverImageAlt: string;
  professionalName: string;
  professionalTitle: string;
  professionalImage?: ImageFieldType;
  pullQuote?: string;
  journey: string;
  niche?: string;
  nicheTypography?: {
    fontSize?: string;
    fontFamily?: string;
    fontWeight?: string;
    fontStyle?: string;
    color?: string;
    alignment?: string;
  };
  glamlinkUsage?: string;
  achievements?: string[];
  socialLinks?: {
    instagram?: string;
    website?: string;
    glamlinkProfile?: string;
  };
  photoGallery?: {
    title?: string;
    images: Array<{
      url: ImageFieldType;
      alt: string;
      caption?: string;
    }>;
  };
}

export interface WhatsNewGlamlinkContent extends BaseSectionStyling {
  type: 'whats-new-glamlink';
  features?: {
    title: string;
    description: string;
    icon?: string;
    availability?: string;
  }[];
  sneakPeeks?: {
    title: string;
    teaser: string;
    releaseDate?: string;
  }[];
  tips?: {
    title: string;
    description: string;
    link?: string;
  }[];
  usageBoosts?: {
    title: string;
    impact: string;
    metric?: string;
  }[];
  ctaButtonText?: string;
  ctaButtonLink?: string;
}

export interface TopTreatmentContent extends BaseSectionStyling {
  type: 'top-treatment';
  treatmentName: string;
  treatmentNameTypography?: {
    fontSize?: string;
    fontFamily?: string;
    fontWeight?: string;
    fontStyle?: string;
    color?: string;
    alignment?: string;
  };
  heroImage: ImageFieldType;
  heroVideoSettings?: {
    videoType?: 'none' | 'file' | 'youtube'; // Type of video source (default: 'none')
    video?: string; // Optional video file URL (Firebase Storage)
    videoUrl?: string; // Optional YouTube video URL
  };
  // Legacy fields for backward compatibility (deprecated)
  heroVideoType?: 'none' | 'file' | 'youtube';
  heroVideo?: string;
  heroVideoUrl?: string;
  aCloserLook: string;
  benefits?: string[];
  duration?: string;
  frequency?: string;
  priceRange?: string;
  results?: string;
  beforeAfter?: {
    before: ImageFieldType;
    after: ImageFieldType;
  };
  proInsights?: {
    proName: string;
    proImage?: ImageFieldType;
    quote: string;
  }[];
  additionalInfo?: string;
  bookingLink?: string;
}

export interface TopProductSpotlightContent extends BaseSectionStyling {
  type: 'top-product-spotlight';
  productName: string;
  productImage: string;
  brandName: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  description: string;
  keyFeatures?: string[];
  ingredients?: string[];
  isBestseller?: boolean;
  proRecommendation?: {
    proName: string;
    proImage?: string;
    quote: string;
  };
  reviewHighlights?: string[];
  unitsSold?: number;
  rating?: number;
  reviewCount?: number;
  shopLink?: string;
  qrCode?: string;
  similarProducts?: {
    id: string;
    name: string;
    image: string;
    price: number;
    link?: string;
  }[];
}

export interface MariesColumnContent extends BaseSectionStyling {
  type: 'maries-column';
  title: string;
  subtitle?: string;
  authorImage?: string;
  openingQuote?: string;
  mainContent: string;
  keyTakeaways?: string[];
  actionItems?: string[];
  closingThought?: string;
  signatureImage?: string;
}

export interface MariesCornerContent extends BaseSectionStyling {
  type: 'maries-corner';
  title?: string; // Section title (e.g., "Retinol: The Beauty Myth That's Aging Your Skin")
  tagline: string; // "Pro Tips for Lasting Lash Extensions"
  subtitle?: string; // Additional text below tagline
  subtitle2?: string; // Third line of subtitle text (optional)
  showAuthorInHeader?: boolean; // Show author info in header instead of quote section
  badgeText?: string; // Custom badge text (default: "FOUNDING PRO")
  badgeWidth?: 'auto' | 'fixed' | number; // Badge width control
  badgeFontSize?: string; // Badge font size (e.g., "text-xs", "text-sm")
  badgePadding?: string; // Badge padding (e.g., "px-2", "px-3", "px-4")
  
  // Header layout and typography
  headerLayout?: 'layout1' | 'layout2' | 'layout3' | 'custom'; // Preset layouts
  titleFontSize?: string; // e.g., "text-4xl", "text-5xl"
  titleFontFamily?: string; // e.g., "font-serif", "font-sans", "font-georgia"
  taglineFontSize?: string; // e.g., "text-xl", "text-2xl"
  taglineFontFamily?: string;
  subtitleFontSize?: string; // e.g., "text-sm", "text-base"
  subtitleFontFamily?: string;
  authorImageSize?: 'small' | 'medium' | 'large' | 'xl' | 'custom'; // Size of author image (preset or custom)
  authorImageWidth?: number; // Custom width in pixels (e.g., 300)
  authorImageHeight?: number; // Custom height in pixels (e.g., 300)
  authorBadgePosition?: 'bottom-center' | 'bottom-left' | 'bottom-right'; // Position of badge on author image
  authorImageBackground?: string; // Background color for author image (e.g., "bg-beige", "bg-gray-100")
  authorImagePosition?: string; // Image focal point position (e.g., "center", "top", "custom")
  authorImagePositionX?: number; // Custom horizontal position percentage (0-100)
  authorImagePositionY?: number; // Custom vertical position percentage (0-100)
  
  // Quote styling
  quoteAlignment?: 'left' | 'center' | 'bottom-center'; // Position of quote on image
  quoteTextColor?: string; // e.g., "text-white", "text-gray-100"
  quoteStyle?: 'decorative' | 'inline'; // Large decorative quotes vs inline quotes
  
  // Drop cap styling for article
  enableDropCap?: boolean; // Enable large first letter
  dropCapStyle?: 'classic' | 'modern' | 'elegant'; // Drop cap style variant
  dropCapColor?: string; // Custom color for drop cap (e.g., "text-glamlink-purple")
  
  // Layout settings
  enableSingleColumn?: boolean; // Use single column layout instead of two columns
  
  // Sidebar visibility controls
  showMariesPicks?: boolean; // Show/hide Marie's Picks section
  showSideStories?: boolean; // Show/hide numbered tips section
  showSocialLink?: boolean; // Show/hide social media section
  
  // Numbered tips customization
  numberedTipsTitle?: string; // Custom title for numbered tips section (use {count} for number)
  displayNumbers?: boolean; // Show/hide numbers next to tips
  
  mainStory: {
    title: string; // Large quote text
    articleTitle?: string; // Optional title for the article section
    articleVideoType?: 'none' | 'file' | 'youtube'; // Type of video source (default: 'none')
    articleVideo?: string; // Optional video file URL (Firebase Storage)
    articleVideoUrl?: string; // Optional YouTube video URL
    content: string; // Main article content
    backgroundImage?: ImageFieldType; // Background image for quote section
    authorImage?: ImageFieldType;
    authorName: string;
    authorTitle: string;
  };
  mariesPicks: {
    title: string;
    products: Array<{
      name: string;
      category: string;
      image: ImageFieldType;
      link?: string;
    }>;
  };
  sideStories: Array<{
    number: string;
    title: string;
    content: string;
  }>;
  photoGallery?: {
    title: string;
    photos: Array<{
      image: ImageFieldType;
      title?: string;
      description?: string;
    }>;
  };
  showPhotoGallery?: boolean; // Show/hide photo gallery section
  socialLink?: {
    platform: string;
    handle: string;
    followText?: string; // Custom follow text (e.g., "Follow Marie")
    qrCode?: string; // Custom QR code image URL, otherwise auto-generated
  };
}

export interface CoinDropContent extends BaseSectionStyling {
  type: 'coin-drop';
  monthlyChallenge?: {
    title: string;
    description: string;
    coinReward: number;
    steps: string[];
    deadline?: string;
    participants?: number;
  };
  waysToEarn: {
    action: string;
    coins: number;
    icon?: string;
    frequency?: string;
  }[];
  featuredRewards: {
    name: string;
    coinCost: number;
    value?: number;
    image?: string;
  }[];
  leaderboard?: {
    name: string;
    coins: number;
    image?: string;
    badge?: string;
  }[];
  specialOffers?: {
    title: string;
    description: string;
    discount: string;
    minCoins: number;
    endsIn?: string;
  }[];
  userBalance?: number;
}

export interface GlamlinkStoriesContent extends BaseSectionStyling {
  type: 'glamlink-stories';
  stories: {
    profileName: string;
    profileImage?: string;
    image: string;
    caption?: string;
    storyType?: 'before-after' | 'tutorial' | 'product' | 'review' | 'post';
    timestamp?: string;
    likes?: number;
    comments?: number;
    views?: number;
    tags?: string[];
    isVideo?: boolean;
    link?: string;
  }[];
  featuredStories?: {
    title: string;
    description: string;
    image: string;
    profileName: string;
    profileImage?: string;
    badge?: string;
    link?: string;
  }[];
}

// Rotating Section Types
export interface SpotlightCityContent extends BaseSectionStyling {
  type: 'spotlight-city';
  cityName: string;
  cityImage?: string;
  description?: string;
  topPros?: {
    name: string;
    specialty: string;
    image?: string;
    link?: string;
    achievement?: string;
  }[];
  localEvents?: {
    title: string;
    date: string;
    location: string;
    description?: string;
  }[];
  trends?: {
    name: string;
    description: string;
    popularity?: 'emerging' | 'trending' | 'hot';
  }[];
}

export interface ProTipsContent extends BaseSectionStyling {
  type: 'pro-tips';
  authorName: string;
  authorTitle?: string;
  authorImage?: string;
  topic: string;
  tips: {
    title: string;
    content: string;
    icon?: string;
    proTip?: string;
  }[];
  callToAction?: {
    text: string;
    link: string;
  };
}

export interface EventRoundUpContent extends BaseSectionStyling {
  type: 'event-roundup';
  upcomingEvents?: {
    title: string;
    date: string;
    location: string;
    description: string;
    image?: string;
    registrationLink?: string;
  }[];
  pastEvents?: {
    title: string;
    date: string;
    highlights: string[];
    images?: string[];
    attendees?: number;
  }[];
}

export interface WhatsHotWhatsOutContent extends BaseSectionStyling {
  type: 'whats-hot-whats-out';
  hotItems: {
    item: string;
    reason?: string;
    emoji?: string;
  }[];
  outItems: {
    item: string;
    reason?: string;
    emoji?: string;
  }[];
}

export interface QuoteWallContent extends BaseSectionStyling {
  type: 'quote-wall';
  quotes: {
    text: string;
    author: string;
    authorTitle?: string;
    authorImage?: string;
    featured?: boolean;
  }[];
  theme?: string;
}

export interface MagazineClosingContent extends BaseSectionStyling {
  type: 'magazine-closing';
  
  // Display toggles
  showWhatsNext?: boolean;
  showSpotlightReel?: boolean;
  showJoinMovement?: boolean;
  
  // What's Next fields
  nextIssueTitle?: string;
  nextIssueCover?: ImageFieldType;
  nextIssueDate?: string;
  nextIssueDescription?: string; // Rich text description for next issue
  upcomingHighlights?: Array<{
    title: string;
    description?: string;
    image?: ImageFieldType;
  }>;
  upcomingHighlightsTitle?: string; // Title for upcoming highlights section
  
  // Spotlight Reel fields
  reelTitle?: string;
  reelSubTitle?: string; // Subtitle for the reel section
  spotlights?: Array<{
    image: ImageFieldType;
    name: string;
    caption?: string;
    link?: string;
  }>;
  gridLayout?: '2x3' | '3x2';
  
  // Join Movement fields
  heroHeadline?: string;
  subheadline?: string;
  bullets?: string[];
  backgroundImage?: ImageFieldType;
  useOverlayStyle?: boolean;
  
  // Common CTA fields
  ctaHeadline?: string;
  ctaQrCode?: string;
  ctaLink?: string;
  ctaButtonText?: string;
  ctaTagline?: string; // Optional tagline below CTA button
}

// Catalog section types that map to existing components
export type CatalogSectionType = 
  | 'beauty-lab'
  | 'ugc-spotlight'
  | 'beauty-box'
  | 'gen-z-trends'
  | 'ai-advisor'
  | 'sustainable'
  | 'investment'
  | 'live-commerce'
  | 'science'
  | 'multi-gen';

export interface CatalogSectionContent extends BaseSectionStyling {
  type: 'catalog-section';
  catalogType: CatalogSectionType;
  data?: {
    // Data to pass to the catalog component
    // This overrides any Firestore data
    clinicalTrials?: ClinicalTrial[];
    userContent?: UserGeneratedContent[];
    beautyBoxes?: BeautyBoxSubscription[];
    trends?: YouthTrendItem[];
    products?: SustainableProduct[];
    investments?: BeautyInvestment[];
    events?: LiveCommerceEvent[];
    // Add other data types as needed
    
    // Pagination-specific properties for format-contained version
    showStats?: boolean;
    showLabelsGuide?: boolean;
    showCTA?: boolean;
    showHeader?: boolean;
    showTopics?: number[];
    showCompatibilityGuide?: boolean;
    showResources?: boolean;
  };
}

// Position configuration for a single breakpoint
export interface Position {
  bottom?: string;
  top?: string;
  left?: string;
  right?: string;
  width?: string;
  textAlign?: 'left' | 'center' | 'right';
}

// Responsive position configuration
export interface ResponsivePosition {
  default?: Position;  // mobile first (0px and up)
  sm?: Position;       // 640px and up
  md?: Position;       // 768px and up
  lg?: Position;       // 1024px and up
  xl?: Position;       // 1280px and up
  '2xl'?: Position;    // 1536px and up
  [key: string]: Position | undefined;  // Index signature for dynamic access
}

// Text placement configuration
export interface TextPlacement {
  verticalAlign?: 'top' | 'center' | 'bottom';
  horizontalAlign?: 'left' | 'center' | 'right';
  featuredPersonPosition?: Position | ResponsivePosition;
  featuredTitlePosition?: Position | ResponsivePosition;
  titlePosition?: Position | ResponsivePosition;
}

// Responsive height configuration
export interface ResponsiveHeight {
  default?: string;  // mobile first (0px and up)
  sm?: string;       // 640px and up
  md?: string;       // 768px and up
  lg?: string;       // 1024px and up
  xl?: string;       // 1280px and up
  '2xl'?: string;    // 1536px and up
  [key: string]: string | undefined;  // Index signature for dynamic access
}

// Magazine Issue List Types
export interface MagazineIssueCard {
  id: string;
  urlId?: string; // URL-friendly identifier
  title: string;
  subtitle: string;
  featuredPerson?: string;
  featuredTitle?: string;
  issueNumber: number;
  issueDate: string;
  coverImage: string;
  coverImageAlt: string;
  coverBackgroundImage?: string;
  useCoverBackground?: boolean;
  coverDisplayMode?: 'html' | 'background';
  description: string;
  coverQuote?: string; // HTML supported quote text for cover
  coverQuotePosition?: 'in-image' | 'above-description'; // Where to display the quote
  featured: boolean;
  visible?: boolean; // Controls whether issue is shown on public pages (defaults to true)
  textPlacement?: TextPlacement;
  featuredPersonIssueHeight?: string | ResponsiveHeight;
}

// Magazine Page Types for Pagination
export interface MagazinePage {
  pageNumber: number;
  isLeftPage: boolean;
  sections: MagazinePageSection[];
}

export interface MagazinePageSection {
  section: MagazineIssueSection;
  startIndex?: number; // For partial content rendering
  endIndex?: number;   // For partial content rendering
}

export interface MagazineSpread {
  leftPage: MagazinePage | null;
  rightPage: MagazinePage | null;
}

// Table of Contents Types
export interface TOCItem {
  id: string;
  title: string;
  subtitle?: string;
  type: MagazineIssueSection['type'];
  pageNumber: number;
  icon: string;
}

export interface TableOfContentsProps {
  issue: MagazineIssue;
  pages: MagazinePage[];
  currentPage: number;
  onNavigate: (pageNumber: number) => void;
  isOpen: boolean;
  onClose: () => void;
}