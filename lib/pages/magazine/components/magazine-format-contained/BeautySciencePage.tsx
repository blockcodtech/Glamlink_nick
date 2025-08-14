'use client';

import { useState } from 'react';
import Link from 'next/link';

interface BeautySciencePageProps {
  showHeader?: boolean;
  showTopics?: number[];
  showCompatibilityGuide?: boolean;
  showResources?: boolean;
  startIndex?: number;
}

interface ScienceTopic {
  id: string;
  title: string;
  category: string;
  readTime: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  keyPoints: string[];
  myth?: string;
  fact?: string;
}

interface Ingredient {
  name: string;
  benefits: string[];
  scientificName?: string;
  concentrationRange?: string;
  compatibleWith: string[];
  notCompatibleWith: string[];
}

export default function BeautySciencePage({ 
  showHeader = true,
  showTopics = [],
  showCompatibilityGuide = false,
  showResources = false,
  startIndex = 0
}: BeautySciencePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);

  const categories = ['all', 'ingredients', 'formulations', 'myths', 'research'];

  const scienceTopics: ScienceTopic[] = [
    {
      id: 'retinol-science',
      title: 'The Science Behind Retinol: How It Actually Works',
      category: 'ingredients',
      readTime: '5 min',
      difficulty: 'intermediate',
      keyPoints: [
        'Increases cell turnover rate by 3-4x',
        'Stimulates collagen production in dermis',
        'Requires 12 weeks for visible results',
        'Converts to retinoic acid in skin cells'
      ],
      myth: 'Retinol thins the skin',
      fact: 'Retinol actually thickens the dermis by boosting collagen production'
    },
    {
      id: 'vitamin-c-stability',
      title: 'Why Vitamin C Turns Orange: Oxidation Explained',
      category: 'formulations',
      readTime: '4 min',
      difficulty: 'beginner',
      keyPoints: [
        'L-ascorbic acid is unstable in water',
        'pH must be below 3.5 for stability',
        'Ferulic acid doubles photoprotection',
        'Vitamin E increases stability by 90%'
      ]
    },
    {
      id: 'peptides-truth',
      title: 'Do Peptides Really Work? A Scientific Review',
      category: 'research',
      readTime: '6 min',
      difficulty: 'advanced',
      keyPoints: [
        'Signal peptides trigger collagen synthesis',
        'Carrier peptides deliver trace elements',
        'Neurotransmitter peptides reduce wrinkles',
        'Molecular size affects penetration'
      ]
    },
    {
      id: 'hyaluronic-myth',
      title: 'Hyaluronic Acid Myths: Size Matters',
      category: 'myths',
      readTime: '3 min',
      difficulty: 'beginner',
      keyPoints: [
        'Can hold 1000x its weight in water',
        'Different molecular weights have different functions',
        'Low MW (<50kDa) penetrates deeper',
        'High MW (>1000kDa) forms protective film'
      ],
      myth: 'All hyaluronic acid is the same',
      fact: 'Molecular weight determines penetration and function'
    },
    {
      id: 'niacinamide-guide',
      title: 'Niacinamide: The Multi-Tasking Molecule',
      category: 'ingredients',
      readTime: '4 min',
      difficulty: 'intermediate',
      keyPoints: [
        'Reduces sebum production by 23%',
        'Improves barrier function in 4 weeks',
        'Safe to mix with most actives',
        'Optimal concentration: 2-5%'
      ]
    },
    {
      id: 'preservatives-safety',
      title: 'Preservatives: Why Your Products Need Them',
      category: 'formulations',
      readTime: '5 min',
      difficulty: 'intermediate',
      keyPoints: [
        'Prevent dangerous bacterial growth',
        'Extend shelf life from days to years',
        'Challenge testing ensures safety',
        'Natural ≠ preservative-free'
      ],
      myth: 'Preservative-free is always better',
      fact: 'Preservatives prevent harmful bacteria that can cause infections'
    }
  ];

  const ingredientDatabase: Ingredient[] = [
    {
      name: 'Retinol',
      scientificName: 'Vitamin A',
      benefits: ['Anti-aging', 'Acne treatment', 'Texture improvement'],
      concentrationRange: '0.25% - 1%',
      compatibleWith: ['Niacinamide', 'Hyaluronic Acid', 'Peptides'],
      notCompatibleWith: ['Vitamin C', 'AHAs', 'BHAs', 'Benzoyl Peroxide']
    },
    {
      name: 'Vitamin C',
      scientificName: 'L-Ascorbic Acid',
      benefits: ['Brightening', 'Antioxidant', 'Collagen synthesis'],
      concentrationRange: '10% - 20%',
      compatibleWith: ['Vitamin E', 'Ferulic Acid', 'Hyaluronic Acid'],
      notCompatibleWith: ['Retinol', 'Niacinamide (in same routine)', 'Copper Peptides']
    },
    {
      name: 'Salicylic Acid',
      scientificName: 'Beta Hydroxy Acid (BHA)',
      benefits: ['Exfoliation', 'Acne treatment', 'Pore clearing'],
      concentrationRange: '0.5% - 2%',
      compatibleWith: ['Niacinamide', 'Hyaluronic Acid'],
      notCompatibleWith: ['Retinol', 'Vitamin C', 'Other exfoliants']
    }
  ];

  const filteredTopics = selectedCategory === 'all' 
    ? scienceTopics 
    : scienceTopics.filter(topic => topic.category === selectedCategory);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-700';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-700';
      case 'advanced':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const displayTopics = showTopics.length > 0 
    ? filteredTopics.filter((_, index) => showTopics.includes(index))
    : [];

  return (
    <div className="h-full flex flex-col">
      {/* Section Header - only on first page */}
      {showHeader && (
        <>
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Beauty Science Simplified
            </h2>
            <p className="text-base text-gray-600">
              Evidence-based insights to help you make informed beauty decisions
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all capitalize ${
                  selectedCategory === category
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Continuation indicator */}
      {startIndex > 0 && !showCompatibilityGuide && !showResources && (
        <p className="text-sm text-gray-500 italic mb-4">Continued from previous page</p>
      )}

      {/* Science Topics */}
      {displayTopics.length > 0 && (
        <div className="space-y-3 mb-6 flex-1">
          {displayTopics.map((topic) => (
            <div key={topic.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div
                className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpandedTopic(expandedTopic === topic.id ? null : topic.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base font-semibold text-gray-900">
                        {topic.title}
                      </h3>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${getDifficultyColor(topic.difficulty)}`}>
                        {topic.difficulty}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-600">
                      <span>📚 {topic.readTime} read</span>
                      <span className="capitalize">📁 {topic.category}</span>
                    </div>
                  </div>
                  <div className="text-gray-400 text-sm">
                    {expandedTopic === topic.id ? '▼' : '▶'}
                  </div>
                </div>
              </div>

              {expandedTopic === topic.id && (
                <div className="px-4 pb-4 border-t border-gray-100">
                  {/* Key Points */}
                  <div className="mt-3">
                    <h4 className="font-semibold text-sm text-gray-900 mb-2">Key Facts:</h4>
                    <ul className="space-y-1">
                      {topic.keyPoints.slice(0, 3).map((point, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="text-blue-600 mr-1 text-xs">•</span>
                          <span className="text-xs text-gray-700">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Myth vs Fact */}
                  {topic.myth && topic.fact && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div className="bg-red-50 rounded p-2">
                        <h5 className="font-semibold text-xs text-red-700 mb-1">❌ Myth</h5>
                        <p className="text-xs text-gray-700">{topic.myth}</p>
                      </div>
                      <div className="bg-green-50 rounded p-2">
                        <h5 className="font-semibold text-xs text-green-700 mb-1">✓ Fact</h5>
                        <p className="text-xs text-gray-700">{topic.fact}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Ingredient Compatibility Guide */}
      {showCompatibilityGuide && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 text-center">
            Ingredient Compatibility Guide
          </h3>
          
          <div className="grid grid-cols-3 gap-3">
            {ingredientDatabase.map((ingredient) => (
              <div key={ingredient.name} className="bg-white rounded-lg p-3">
                <h4 className="font-semibold text-sm text-gray-900">
                  {ingredient.name}
                </h4>
                {ingredient.scientificName && (
                  <p className="text-xs text-gray-600 italic mb-2">
                    {ingredient.scientificName}
                  </p>
                )}
                
                <div className="space-y-2">
                  <div>
                    <span className="text-xs font-medium text-gray-500">
                      Range:
                    </span>
                    <p className="text-xs text-gray-700">{ingredient.concentrationRange}</p>
                  </div>
                  
                  <div>
                    <span className="text-xs font-medium text-green-600">
                      ✓ Mix with:
                    </span>
                    <p className="text-xs text-gray-700">
                      {ingredient.compatibleWith.slice(0, 2).join(', ')}
                    </p>
                  </div>
                  
                  <div>
                    <span className="text-xs font-medium text-red-600">
                      ✗ Avoid:
                    </span>
                    <p className="text-xs text-gray-700">
                      {ingredient.notCompatibleWith.slice(0, 2).join(', ')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scientific Resources and CTA */}
      {showResources && (
        <div className="flex-1 flex flex-col justify-center">
          <div className="bg-white rounded-lg p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 text-center">
              Want to Learn More?
            </h3>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-3">
                <div className="text-2xl mb-1">📖</div>
                <h4 className="font-medium text-sm text-gray-900">Research Papers</h4>
                <p className="text-xs text-gray-600 mt-1">
                  Access peer-reviewed studies
                </p>
              </div>
              <div className="p-3">
                <div className="text-2xl mb-1">🧪</div>
                <h4 className="font-medium text-sm text-gray-900">Clinical Trials</h4>
                <p className="text-xs text-gray-600 mt-1">
                  See real testing results
                </p>
              </div>
              <div className="p-3">
                <div className="text-2xl mb-1">👩‍🔬</div>
                <h4 className="font-medium text-sm text-gray-900">Expert Q&A</h4>
                <p className="text-xs text-gray-600 mt-1">
                  Ask dermatologists
                </p>
              </div>
              <div className="p-3">
                <div className="text-2xl mb-1">📊</div>
                <h4 className="font-medium text-sm text-gray-900">Ingredients</h4>
                <p className="text-xs text-gray-600 mt-1">
                  Search 10,000+ items
                </p>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center">
            <p className="text-gray-600 mb-4">
              Make science-backed beauty choices
            </p>
            <Link
              href="/brand"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors"
            >
              Shop Clinically-Proven Products
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}