'use client';

import { SustainableProduct } from '../../types';
import Image from 'next/image';
import Link from 'next/link';

interface SustainableBeautyPageProps {
  products?: SustainableProduct[];
  showStats?: boolean;
  showLabelsGuide?: boolean;
  showCTA?: boolean;
  startIndex?: number;
}

export default function SustainableBeautyPage({ 
  products = [], 
  showStats = true, 
  showLabelsGuide = false, 
  showCTA = false,
  startIndex = 0
}: SustainableBeautyPageProps) {
  
  const getSustainabilityColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 80) return 'text-blue-600 bg-blue-100';
    if (score >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-gray-600 bg-gray-100';
  };

  const showHeader = showStats && startIndex === 0;

  return (
    <div className="h-full flex flex-col">
      {/* Section Header - only on first page */}
      {showHeader && (
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Sustainable Beauty
          </h2>
          <p className="text-base text-gray-600">
            Eco-conscious products that are good for you and the planet
          </p>
        </div>
      )}

      {/* Continuation indicator */}
      {startIndex > 0 && !showLabelsGuide && !showCTA && (
        <p className="text-sm text-gray-500 italic mb-4">Continued from previous page</p>
      )}

      {/* Sustainability Stats - only on first page */}
      {showStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-green-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-green-600">67.7%</div>
            <div className="text-xs text-gray-600">Value Sustainability</div>
          </div>
          <div className="bg-blue-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-blue-600">56.2%</div>
            <div className="text-xs text-gray-600">Pay Premium for Eco</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-purple-600">82%</div>
            <div className="text-xs text-gray-600">Want Refillables</div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-yellow-600">91%</div>
            <div className="text-xs text-gray-600">Prefer Cruelty-Free</div>
          </div>
        </div>
      )}

      {/* Products Grid */}
      {products.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4 flex-1">
          {products.map((product) => {
            const scoreColor = getSustainabilityColor(product.sustainabilityScore);
            
            return (
              <div key={product.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow h-fit">
                <div className="flex">
                  {/* Product Image */}
                  <div className="relative w-36 h-36 bg-gray-100 flex-shrink-0">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                    {product.refillable && (
                      <div className="absolute top-1 left-1 bg-green-600 text-white px-2 py-0.5 rounded text-xs font-semibold">
                        ♻️ Refillable
                      </div>
                    )}
                  </div>

                  <div className="flex-1 p-4">
                    {/* Sustainability Score */}
                    <div className="mb-2">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${scoreColor}`}>
                        🌿 {product.sustainabilityScore}% Eco Score
                      </span>
                    </div>

                    {/* Product Info */}
                    <h3 className="font-semibold text-gray-900 text-sm mb-1">
                      {product.name}
                    </h3>
                    <p className="text-xs text-gray-600">
                      by {product.brandName}
                    </p>

                    {/* Price */}
                    <div className="text-xl font-bold text-gray-900 mt-1">
                      ${product.price}
                    </div>

                    {/* Eco Features */}
                    <div className="mt-2 space-y-0.5">
                      {product.ecoFeatures.slice(0, 3).map((feature, idx) => (
                        <div key={idx} className="flex items-center text-xs text-gray-600">
                          <span className="text-green-500 mr-1">✓</span>
                          {feature}
                        </div>
                      ))}
                    </div>

                    {/* Carbon Footprint */}
                    {product.carbonFootprint && (
                      <div className="mt-2 text-xs text-gray-500">
                        🌍 {product.carbonFootprint}
                      </div>
                    )}
                  </div>
                </div>

                {/* Certifications */}
                <div className="px-4 pb-3 border-t border-gray-100">
                  <div className="flex items-center pt-2">
                    <span className="text-xs text-gray-500 mr-2">Certified:</span>
                    <div className="flex flex-wrap gap-1">
                      {product.certifications.slice(0, 3).map((cert, idx) => (
                        <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sustainability Guide */}
      {showLabelsGuide && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 mt-4">
          <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
            Understanding Sustainability Labels
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl mb-2">♻️</div>
              <h4 className="font-semibold text-gray-900 text-sm mb-1">Refillable</h4>
              <p className="text-xs text-gray-600">
                Reduce packaging waste with refill options
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-2">🌱</div>
              <h4 className="font-semibold text-gray-900 text-sm mb-1">Biodegradable</h4>
              <p className="text-xs text-gray-600">
                Naturally breaks down without harm
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-2">🐰</div>
              <h4 className="font-semibold text-gray-900 text-sm mb-1">Cruelty-Free</h4>
              <p className="text-xs text-gray-600">
                No animal testing at any stage
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Call to Action - only on last page */}
      {showCTA && (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
          <p className="text-gray-600 mb-4">
            Join the sustainable beauty movement
          </p>
          <Link
            href="/brand"
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white font-semibold rounded-lg hover:from-green-700 hover:to-blue-700 transition-colors"
          >
            Shop All Eco-Friendly Products
          </Link>
        </div>
      )}
    </div>
  );
}