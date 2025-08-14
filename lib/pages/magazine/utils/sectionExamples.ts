/**
 * Example JSON structures for each section type
 * These serve as templates and documentation for users editing in JSON mode
 */

export const sectionExamples: Record<string, any> = {
  'maries-corner': {
    type: 'maries-corner',
    tagline: 'Pro Tips for Lasting Lash Extensions',
    mainStory: {
      title: 'Proper aftercare is key to maintaining beautiful, long-lasting extensions',
      content: `Lash extensions have revolutionized the beauty industry, but their longevity depends entirely on how well you care for them. After years of working with thousands of clients and training hundreds of lash artists, I've discovered that the difference between lashes that last 2 weeks versus 4 weeks comes down to a few critical aftercare practices.

The first 24-48 hours after your appointment are absolutely crucial. This is when the adhesive is still curing and forming its strongest bond. During this time, avoid any contact with water, steam, or excessive heat. I know it's tempting to show off your new lashes right away, but patience during this initial period will pay off with weeks of gorgeous lashes.

Daily maintenance is simpler than most people think. Use a specialized lash cleanser every morning and evening to remove oils, makeup residue, and debris that can break down the adhesive. Gently brush through your lashes with a clean spoolie to keep them separated and fluffy. And here's a pro tip that many people miss: always pat your lashes dry after cleansing instead of rubbing them.

Remember, your lash extensions are an investment in your beauty routine. With proper care, you'll wake up every morning with perfect lashes and save countless hours on your daily makeup routine. The key is consistency and gentleness - treat your lashes like the delicate beauty enhancement they are.`,
      authorImage: '/images/marie-headshot.jpg',
      authorName: 'Marie Marks',
      authorTitle: 'Founder & CEO, Glamlink'
    },
    mariesPicks: {
      title: "MARIE'S PICKS",
      products: [
        {
          name: 'GlamLink Lash Cleanser',
          category: 'Lash Care',
          image: '/images/lash-cleanser.jpg',
          link: 'https://glamlink.com/products/lash-cleanser'
        },
        {
          name: 'Silk Sleep Mask',
          category: 'Sleep Essentials',
          image: '/images/silk-sleep-mask.jpg',
          link: 'https://glamlink.com/products/silk-sleep-mask'
        },
        {
          name: 'Lash Growth Serum',
          category: 'Treatment',
          image: '/images/lash-serum.jpg',
          link: 'https://glamlink.com/products/growth-serum'
        }
      ]
    },
    sideStories: [
      {
        number: '1',
        title: 'Sleep with a face pressed against your pillow',
        content: 'Sleeping face-down or on your side can crush your lashes against the pillow, causing them to bend, break, or fall out prematurely. Always try to sleep on your back.'
      },
      {
        number: '2',
        title: 'Use oil-based makeup removers',
        content: 'Oil breaks down lash adhesive instantly. Even "oil-free" products can contain ingredients that weaken the bond. Stick to water-based, lash-safe products only.'
      },
      {
        number: '3',
        title: 'Skip your lash cleaning routine',
        content: 'Not cleaning your lashes daily leads to buildup of oils, dead skin, and bacteria, which not only breaks down adhesive but can also cause infections.'
      }
    ],
    socialLink: {
      platform: 'GlamLink',
      handle: 'lashbymarie',
      qrCode: '/images/qr-marie-glamlink.png'
    }
  },

  'maries-column': {
    type: 'maries-column',
    title: 'Building Your Beauty Empire',
    subtitle: 'Lessons from the trenches of entrepreneurship',
    authorImage: '/images/marie.jpg',
    openingQuote: 'Success is not final, failure is not fatal: it is the courage to continue that counts.',
    mainContent: 'This week, I want to share something personal with you...',
    keyTakeaways: [
      'Start with a clear vision but be flexible in execution',
      'Build genuine relationships with your clients',
      'Invest in continuous education'
    ],
    actionItems: [
      'Define your unique value proposition',
      'Connect with 3 new potential clients this week',
      'Schedule time for skill development'
    ],
    closingThought: 'Remember, every expert was once a beginner. Keep pushing forward.',
    signatureImage: '/images/signature.png'
  },

  'cover-pro-feature': {
    type: 'cover-pro-feature',
    professionalName: 'Sarah Johnson',
    businessName: 'Lash by Sarah',
    location: 'Los Angeles, CA',
    specialties: ['Volume Lashes', 'Classic Extensions', 'Lash Lifts'],
    yearsExperience: 8,
    profileImage: '/images/sarah.jpg',
    coverQuote: 'Beauty is about enhancing what you have. Let yourself shine through!',
    bio: 'Sarah Johnson is a master lash artist with over 8 years of experience...',
    achievements: [
      'Certified Master Lash Technician',
      'Winner of Best Lash Artist LA 2023',
      'Trained over 100 students'
    ],
    socialMedia: {
      instagram: '@lashbysarah',
      website: 'www.lashbysarah.com'
    },
    featuredWork: [
      {
        image: '/images/work1.jpg',
        caption: 'Volume set with D curl'
      }
    ]
  },

  'featured-story': {
    type: 'featured-story',
    heroImage: '/images/story-hero.jpg',
    heroImageAlt: 'Beauty transformation story',
    author: 'Jane Doe',
    readTime: '5 min read',
    body: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit...',
    images: [
      {
        url: '/images/story1.jpg',
        alt: 'Before and after',
        caption: 'Amazing transformation'
      }
    ]
  },

  'product-showcase': {
    type: 'product-showcase',
    theme: 'Summer Essentials',
    productIds: ['product-1', 'product-2', 'product-3'],
    layout: 'grid'
  },

  'coin-drop': {
    type: 'coin-drop',
    monthlyChallenge: {
      title: 'Summer Glow Challenge',
      description: 'Complete all steps to earn bonus coins!',
      coinReward: 500,
      steps: [
        'Post a before/after transformation',
        'Share your favorite product',
        'Refer a friend'
      ],
      deadline: '2025-08-31',
      participants: 150
    },
    waysToEarn: [
      {
        action: 'Complete your profile',
        coins: 100,
        frequency: 'one-time'
      },
      {
        action: 'Daily login',
        coins: 10,
        frequency: 'daily'
      }
    ],
    featuredRewards: [
      {
        name: 'Premium Lash Kit',
        coinCost: 1000,
        value: 150,
        image: '/images/reward1.jpg'
      }
    ]
  },

  'whats-new-glamlink': {
    type: 'whats-new-glamlink',
    updates: [
      {
        title: 'New AI Beauty Advisor',
        description: 'Get personalized recommendations powered by AI',
        icon: '🤖',
        link: '/features/ai-advisor'
      },
      {
        title: 'Mobile App Launch',
        description: 'Now available on iOS and Android',
        icon: '📱',
        link: '/mobile'
      }
    ],
    upcomingFeatures: [
      {
        title: 'Video Consultations',
        expectedDate: '2025-09',
        description: 'Connect with clients via video chat'
      }
    ]
  },

  'quote-wall': {
    type: 'quote-wall',
    quotes: [
      {
        text: 'Beauty begins the moment you decide to be yourself.',
        author: 'Coco Chanel',
        authorTitle: 'Fashion Designer'
      },
      {
        text: 'Confidence is the best makeup you can wear.',
        author: 'Anonymous'
      }
    ],
    theme: 'inspiration'
  }
};

/**
 * Get example JSON for a specific section type
 */
export function getSectionExample(sectionType: string): any {
  return sectionExamples[sectionType] || {
    type: sectionType,
    // Provide a minimal template
    title: 'Example Title',
    content: 'Example content for ' + sectionType
  };
}

/**
 * Get a formatted JSON string example for display
 */
export function getFormattedExample(sectionType: string): string {
  const example = getSectionExample(sectionType);
  return JSON.stringify(example, null, 2);
}