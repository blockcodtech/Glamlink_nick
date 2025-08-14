'use client';

import { MagazineIssueSection as SectionType } from '../../types';
import Link from 'next/link';
import Image from 'next/image';
import { getCatalogSectionComponent } from '../../utils/sectionMapper';

interface MagazineIssueSectionProps {
  section: SectionType;
  products?: any[]; // We'll fetch these based on IDs
  providers?: any[]; // We'll fetch these based on IDs
}

export default function MagazineIssueSection({ section, products = [], providers = [] }: MagazineIssueSectionProps) {
  const renderContent = () => {
    switch (section.content.type) {
      case 'catalog-section':
        const catalogContent = section.content;
        return getCatalogSectionComponent(catalogContent.catalogType, catalogContent.data);
      case 'featured-story':
        const storyContent = section.content;
        return (
          <article className="prose prose-lg max-w-none">
            <div className="relative aspect-[16/9] mb-8 -mx-4 md:-mx-8">
              <Image
                src={storyContent.heroImage}
                alt={storyContent.heroImageAlt}
                fill
                className="object-cover"
              />
            </div>
            
            <div className="flex items-center gap-4 text-sm text-gray-600 mb-6">
              {storyContent.author && <span>By {storyContent.author}</span>}
              {storyContent.readTime && <span>• {storyContent.readTime}</span>}
            </div>
            
            <div className="whitespace-pre-wrap">{storyContent.body}</div>
            
            {storyContent.images && storyContent.images.length > 0 && (
              <div className="grid md:grid-cols-2 gap-6 my-8">
                {storyContent.images.map((image, index) => (
                  <figure key={index}>
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={image.url}
                        alt={image.alt}
                        fill
                        className="object-cover rounded-lg"
                      />
                    </div>
                    {image.caption && (
                      <figcaption className="text-sm text-gray-600 mt-2 text-center">
                        {image.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </article>
        );

      case 'product-showcase':
        const productContent = section.content;
        return (
          <div>
            {productContent.theme && (
              <p className="text-glamlink-teal font-medium mb-6">{productContent.theme}</p>
            )}
            
            {products.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <Link
                    key={product.id}
                    href={`/brand/${product.brandId}/products/${product.id}`}
                    className="group"
                  >
                    <div className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="relative aspect-square">
                        <Image
                          src={product.image || '/images/placeholder.png'}
                          alt={product.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="p-4">
                        <h4 className="font-semibold text-gray-900 group-hover:text-glamlink-teal transition-colors">
                          {product.name}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">{product.brandName}</p>
                        <p className="text-lg font-bold text-gray-900 mt-2">${product.price}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <p className="text-gray-500">Products coming soon</p>
              </div>
            )}
          </div>
        );

      case 'provider-spotlight':
        const providerContent = section.content;
        return (
          <div>
            {providerContent.focusArea && (
              <p className="text-glamlink-teal font-medium mb-6">{providerContent.focusArea}</p>
            )}
            
            {providers.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {providers.map((provider) => (
                  <Link
                    key={provider.id}
                    href={`/brand/${provider.brandId}/providers/${provider.id}`}
                    className="group"
                  >
                    <div className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="relative aspect-square">
                        <Image
                          src={provider.profileImage || '/images/placeholder.png'}
                          alt={provider.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="p-4">
                        <h4 className="font-semibold text-gray-900 group-hover:text-glamlink-teal transition-colors">
                          {provider.name}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">{provider.specialty}</p>
                        <div className="flex items-center mt-2">
                          <span className="text-yellow-500">★</span>
                          <span className="text-sm text-gray-700 ml-1">
                            {provider.rating} ({provider.reviewCount} reviews)
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <p className="text-gray-500">Providers coming soon</p>
              </div>
            )}
          </div>
        );

      case 'trend-report':
        const trendContent = section.content;
        return (
          <div className="grid md:grid-cols-2 gap-8">
            {trendContent.trends.map((trend, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm overflow-hidden">
                {trend.image && (
                  <div className="relative aspect-[16/9]">
                    <Image
                      src={trend.image}
                      alt={trend.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xl font-semibold text-gray-900">{trend.name}</h4>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      trend.popularity === 'viral' ? 'bg-red-100 text-red-700' :
                      trend.popularity === 'trending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {trend.popularity}
                    </span>
                  </div>
                  <p className="text-gray-600">{trend.description}</p>
                </div>
              </div>
            ))}
          </div>
        );

      case 'beauty-tips':
        const tipsContent = section.content;
        return (
          <div className="space-y-6">
            {tipsContent.tips.map((tip, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">{tip.title}</h4>
                    <p className="text-gray-600">{tip.description}</p>
                  </div>
                  <span className={`ml-4 px-3 py-1 rounded-full text-xs font-medium ${
                    tip.difficulty === 'beginner' ? 'bg-green-100 text-green-700' :
                    tip.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {tip.difficulty}
                  </span>
                </div>
              </div>
            ))}
          </div>
        );

      case 'transformation':
        const transformContent = section.content;
        return (
          <div className="grid md:grid-cols-2 gap-8">
            {transformContent.transformations.map((transform) => (
              <div key={transform.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="grid grid-cols-2">
                  <div className="relative aspect-square">
                    <Image
                      src={transform.beforeImage}
                      alt="Before"
                      fill
                      className="object-cover"
                    />
                    <div className="absolute bottom-2 left-2 bg-black/70 text-white px-2 py-1 rounded text-sm">
                      Before
                    </div>
                  </div>
                  <div className="relative aspect-square">
                    <Image
                      src={transform.afterImage}
                      alt="After"
                      fill
                      className="object-cover"
                    />
                    <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-sm">
                      After
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">{transform.title}</h4>
                  <p className="text-sm text-gray-600 mb-3">Timeframe: {transform.timeframe}</p>
                  {transform.testimonial && (
                    <blockquote className="italic text-gray-700 border-l-4 border-glamlink-teal pl-4">
                      "{transform.testimonial}"
                    </blockquote>
                  )}
                </div>
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <section className="py-12">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">{section.title}</h2>
        {section.subtitle && (
          <p className="text-lg text-gray-600">{section.subtitle}</p>
        )}
      </div>
      
      {renderContent()}
    </section>
  );
}