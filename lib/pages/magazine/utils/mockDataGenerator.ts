import { CertifiedProvider, Product } from '@/lib/pages/brand/types';

// Generate trending providers with high ratings
export function generateMockTrendingProviders(): CertifiedProvider[] {
  const specialties = [
    'Skincare Specialist',
    'Makeup Artist',
    'Hair Stylist',
    'Lash Technician',
    'Nail Artist',
    'Brow Specialist',
    'Aesthetician',
    'Beauty Therapist'
  ];

  const names = [
    'Sarah Johnson',
    'Maria Garcia',
    'Emily Chen',
    'Jessica Williams',
    'Amanda Rodriguez',
    'Nicole Brown',
    'Samantha Davis',
    'Rachel Miller'
  ];

  const locations = [
    'Los Angeles, CA',
    'New York, NY',
    'Miami, FL',
    'Chicago, IL',
    'Dallas, TX',
    'San Francisco, CA',
    'Seattle, WA',
    'Boston, MA'
  ];

  return names.map((name, index) => ({
    id: `provider-${index + 1}`,
    name,
    profileImage: `https://images.unsplash.com/photo-${[
      '1594744803329-e58b31de8bf5',
      '1607746882042-944635dfe10e',
      '1580618672591-eb180b1a973f',
      '1599983424491-c6943c0f7c9a',
      '1617586227686-1cf3c8101394',
      '1605462863863-6ea5e8e36d2a',
      '1612852098323-5be9f5b1c234',
      '1614090353101-24db49128f21'
    ][index]}?w=400&h=400&fit=crop&auto=format`,
    thumbnailImage: `https://images.unsplash.com/photo-${[
      '1594744803329-e58b31de8bf5',
      '1607746882042-944635dfe10e',
      '1580618672591-eb180b1a973f',
      '1599983424491-c6943c0f7c9a',
      '1617586227686-1cf3c8101394',
      '1605462863863-6ea5e8e36d2a',
      '1612852098323-5be9f5b1c234',
      '1614090353101-24db49128f21'
    ][index]}?w=200&h=200&fit=crop&auto=format`,
    imageAlt: `${name} - ${specialties[index]}`,
    specialty: specialties[index],
    location: locations[index],
    rating: 4.5 + (Math.random() * 0.5), // 4.5 to 5.0
    reviewCount: Math.floor(Math.random() * 450) + 50, // 50 to 500
    certificationDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000 * 2).toISOString().split('T')[0],
    certificationLevel: index < 4 ? 'platinum' : 'gold',
    isVerified: true,
    bio: `${name} is a certified ${specialties[index].toLowerCase()} with over ${Math.floor(Math.random() * 10) + 5} years of experience in the beauty industry.`,
    yearsExperience: Math.floor(Math.random() * 10) + 5,
    phone: '(555) 123-4567',
    email: `${name.toLowerCase().replace(' ', '.')}@beautypro.com`,
    services: [
      'Consultation',
      'Treatment',
      'Follow-up Care',
      'Custom Plans'
    ]
  }));
}

// Generate new products from the last 30 days
export function generateMockNewProducts(): (Product & { brandName: string; brandId: string })[] {
  const productNames = [
    'Hydrating Glow Serum',
    'Vitamin C Brightening Cream',
    'Retinol Night Repair',
    'Collagen Boost Mask',
    'Hyaluronic Acid Essence',
    'Niacinamide Treatment',
    'Peptide Eye Cream',
    'Ceramide Barrier Repair',
    'AHA/BHA Toner',
    'Antioxidant Face Oil',
    'Probiotic Cleanser',
    'Resurfacing Peel'
  ];

  const categories = ['skincare', 'skincare', 'skincare', 'treatments', 'skincare', 'treatments', 'skincare', 'skincare', 'skincare', 'skincare', 'skincare', 'treatments'];
  
  const brandNames = [
    'Glow Beauty Co',
    'Pure Radiance',
    'Luxe Skincare',
    'Natural Essence',
    'Beauty Lab',
    'Skin Science',
    'Botanical Beauty',
    'Crystal Clear',
    'Velvet Touch',
    'Golden Hour',
    'Fresh Face',
    'Dermacure'
  ];

  const productImages = [
    '1620916494361-daef8e1e5263',
    '1612198188184-579aa2c6df93',
    '1611930022228-1d402bf3c080',
    '1617897571615-ce261457d754',
    '1608248543803-ba4c8c24a4c5',
    '1556228578-0d85b3af796c',
    '1570172541511-d2aaf09de490',
    '1617048446183-1780be4e1bf5',
    '1596462600625-81c5c7928945',
    '1608068811191-b9b5eaa33e29',
    '1570194475779-6f08e2e8755a',
    '1612534847014-b7b3acffabec'
  ];

  return productNames.map((name, index) => {
    const daysAgo = Math.floor(Math.random() * 30);
    const createdDate = new Date();
    createdDate.setDate(createdDate.getDate() - daysAgo);
    
    const price = Math.floor(Math.random() * 125) + 25; // $25 to $150
    
    return {
      id: `product-new-${index + 1}`,
      name,
      price,
      originalPrice: Math.random() > 0.7 ? price + Math.floor(Math.random() * 30) + 10 : undefined,
      image: '/images/placeholder.png',
      thumbnailImage: '/images/placeholder.png',
      images: ['/images/placeholder.png'],
      imageAlt: name,
      category: categories[index] as any,
      skinType: ['all'],
      description: `${name} is a revolutionary ${categories[index]} product designed to transform your skin. Formulated with cutting-edge ingredients for visible results.`,
      ingredients: ['Water', 'Glycerin', 'Active Ingredient', 'Natural Extracts'],
      benefits: ['Hydrates', 'Brightens', 'Smooths', 'Protects'],
      usage: 'Apply morning and evening to clean skin.',
      isSpotlight: false,
      inStock: true,
      rating: 4.0 + Math.random() * 1, // 4.0 to 5.0
      reviewCount: Math.floor(Math.random() * 200) + 10,
      createdAt: createdDate.toISOString(),
      brandName: brandNames[index], // For display purposes
      brandId: `brand-${index + 1}` // For linking
    } as Product & { brandName: string; brandId: string };
  });
}

// Generate spotlight/featured products
export function generateMockProductHighlights(): (Product & { brandName: string; brandId: string })[] {
  const highlightProducts = [
    {
      name: 'Ultimate Anti-Aging Collection',
      category: 'skincare',
      description: 'Our most advanced anti-aging system featuring patented peptide technology and clinically proven results.',
      price: 289,
      originalPrice: 350,
      brandName: 'Luxe Skincare'
    },
    {
      name: '24K Gold Rejuvenating Mask',
      category: 'treatments',
      description: 'Luxurious gold-infused mask that lifts, firms, and brightens skin in just 20 minutes.',
      price: 125,
      brandName: 'Golden Hour Beauty'
    },
    {
      name: 'Vitamin ABCDE Superserum',
      category: 'skincare',
      description: 'Revolutionary 5-vitamin complex that addresses all major skin concerns in one powerful formula.',
      price: 165,
      originalPrice: 195,
      brandName: 'Skin Science Lab'
    },
    {
      name: 'Overnight Transformation Kit',
      category: 'skincare',
      description: 'Complete nighttime routine that works while you sleep to reveal radiant skin by morning.',
      price: 198,
      brandName: 'Beauty Lab'
    },
    {
      name: 'Professional Peel System',
      category: 'treatments',
      description: 'Salon-quality chemical peel system for professional results at home.',
      price: 156,
      originalPrice: 189,
      brandName: 'Dermacure Pro'
    },
    {
      name: 'Collagen Infusion Set',
      category: 'skincare',
      description: 'Triple-action collagen system that plumps, firms, and reduces fine lines.',
      price: 225,
      brandName: 'Natural Essence'
    }
  ];

  const spotlightImages = [
    '1556228853178-4132b1f50f53',
    '1611080556385-241b3299611f',
    '1620756126277-79aa5ba8a4d4',
    '1571875544339-0b56fc4c8d95',
    '1617652638370-5a0e9435d3b8',
    '1598440947087-be8921788169'
  ];

  return highlightProducts.map((product, index) => ({
    id: `product-highlight-${index + 1}`,
    name: product.name,
    price: product.price,
    originalPrice: product.originalPrice,
    image: '/images/placeholder.png',
    thumbnailImage: '/images/placeholder.png',
    images: ['/images/placeholder.png'],
    imageAlt: product.name,
    category: product.category as any,
    skinType: ['all'],
    description: product.description,
    ingredients: ['Premium Active Ingredients', 'Peptides', 'Antioxidants', 'Natural Extracts'],
    benefits: ['Anti-aging', 'Brightening', 'Firming', 'Hydrating', 'Protecting'],
    usage: 'Use as directed for best results.',
    isSpotlight: true,
    inStock: true,
    rating: 4.7 + Math.random() * 0.3, // 4.7 to 5.0
    reviewCount: Math.floor(Math.random() * 500) + 100,
    createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
    brandName: product.brandName,
    brandId: `brand-highlight-${index + 1}`
  } as Product & { brandName: string; brandId: string }));
}

// Generate clinical trials data
export function generateMockClinicalTrials() {
  const trials = [
    {
      productName: 'Retinol Renewal Serum',
      brandName: 'Clinical Beauty Lab',
      results: [
        { metric: 'Fine Lines Reduction', improvement: '67%', timeframe: '12 weeks' },
        { metric: 'Skin Elasticity', improvement: '45%', timeframe: '8 weeks' },
        { metric: 'Dark Spots', improvement: '78%', timeframe: '16 weeks' }
      ],
      participants: 120,
      duration: '16 weeks',
      dermatologistReview: 'Exceptional results with minimal irritation. Suitable for all skin types.',
      clinicalRating: 4.8
    },
    {
      productName: 'Vitamin C Brightening Complex',
      brandName: 'Science Skincare',
      results: [
        { metric: 'Skin Brightness', improvement: '89%', timeframe: '6 weeks' },
        { metric: 'Hyperpigmentation', improvement: '72%', timeframe: '12 weeks' },
        { metric: 'Texture Improvement', improvement: '61%', timeframe: '8 weeks' }
      ],
      participants: 85,
      duration: '12 weeks',
      dermatologistReview: 'Powerful antioxidant protection with visible brightening effects.',
      clinicalRating: 4.6
    }
  ];

  return trials.map((trial, index) => ({
    id: `trial-${index + 1}`,
    productId: `product-trial-${index + 1}`,
    brandId: `brand-trial-${index + 1}`,
    ...trial,
    beforeAfterImages: {
      before: '/images/placeholder.png',
      after: '/images/placeholder.png'
    }
  }));
}

// Generate user-generated content
export function generateMockUGC() {
  const content = [
    {
      userName: 'Sarah M.',
      contentType: 'transformation' as const,
      title: 'My 30-Day Skin Transformation',
      content: 'I cannot believe the difference! My acne scars have faded dramatically and my skin feels so smooth.',
      likes: 234,
      comments: 45,
      verifiedPurchase: true
    },
    {
      userName: 'Jessica L.',
      contentType: 'video' as const,
      title: '5-Minute Morning Routine',
      content: 'Quick tutorial on how I use these products for a glowing complexion every morning.',
      likes: 567,
      comments: 89,
      verifiedPurchase: true
    },
    {
      userName: 'Maria G.',
      contentType: 'review' as const,
      title: 'Holy Grail Product Alert!',
      content: 'This serum saved my skin during winter. The hydration is incredible and it layers perfectly.',
      likes: 189,
      comments: 23,
      verifiedPurchase: true
    }
  ];

  return content.map((item, index) => ({
    id: `ugc-${index + 1}`,
    userId: `user-${index + 1}`,
    userImage: `https://i.pravatar.cc/150?img=${index + 1}`,
    mediaUrl: '/images/placeholder.png',
    productIds: [`product-ugc-${index + 1}`],
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    ...item
  }));
}

// Generate beauty box subscriptions
export function generateMockBeautyBoxes() {
  const boxes = [
    {
      name: 'Essential Beauty Box',
      price: 29,
      frequency: 'monthly' as const,
      description: 'Perfect for beauty beginners with 5 curated essentials',
      includedBrands: ['Glossier', 'The Ordinary', 'CeraVe', 'NYX', 'Essence'],
      productCount: 5,
      personalizationLevel: 'basic' as const,
      benefits: ['Free shipping', 'Cancel anytime', '10% member discount', 'Exclusive products']
    },
    {
      name: 'Luxe Discovery Box',
      price: 49,
      frequency: 'monthly' as const,
      description: 'Premium beauty products from high-end brands',
      includedBrands: ['Charlotte Tilbury', 'Too Faced', 'Urban Decay', 'Benefit', 'Tarte'],
      productCount: 7,
      personalizationLevel: 'advanced' as const,
      benefits: ['VIP access', 'Full-size products', 'Beauty concierge', 'Early access to sales']
    },
    {
      name: 'AI Custom Box',
      price: 79,
      frequency: 'monthly' as const,
      description: 'Fully personalized selection based on your AI beauty profile',
      includedBrands: ['Customized selection from 100+ brands'],
      productCount: 10,
      personalizationLevel: 'ai-powered' as const,
      benefits: ['AI skin analysis', 'Guaranteed perfect match', 'Swap any product', 'Personal beauty advisor']
    }
  ];

  return boxes.map((box, index) => ({
    id: `box-${index + 1}`,
    image: '/images/placeholder.png',
    ...box
  }));
}

// Generate all magazine content
export function generateMockMagazineContent() {
  return {
    trendingProviders: generateMockTrendingProviders(),
    newProducts: generateMockNewProducts(),
    productHighlights: generateMockProductHighlights(),
    clinicalTrials: generateMockClinicalTrials(),
    userContent: generateMockUGC(),
    beautyBoxes: generateMockBeautyBoxes()
  };
}