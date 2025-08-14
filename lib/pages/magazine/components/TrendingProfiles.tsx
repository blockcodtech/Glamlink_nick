'use client';

import Link from 'next/link';
import Image from 'next/image';
import { TrendingProfilesProps } from '../types';
import { RatingStars } from '@/lib/components/ui';

export default function TrendingProfiles({ providers, isLoading }: TrendingProfilesProps) {
  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
        <div className="h-6 bg-gray-200 rounded w-96 mb-12"></div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-square bg-gray-200 rounded-lg"></div>
              <div className="h-5 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Section Header */}
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          Trending Profiles
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Discover top-rated beauty professionals making waves in the industry
        </p>
      </div>

      {/* Providers Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {providers.map((provider) => (
          <Link
            key={provider.id}
            href={`/brand/${provider.brandId}/providers/${provider.id}`}
            className="group"
          >
            <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
              {/* Provider Image */}
              <div className="aspect-square relative overflow-hidden">
                <Image
                  src={provider.thumbnailImage || provider.profileImage}
                  alt={provider.imageAlt || provider.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
                {/* Certification Badge */}
                <div className="absolute top-2 right-2">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    provider.certificationLevel === 'platinum' 
                      ? 'bg-purple-100 text-purple-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {provider.certificationLevel.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Provider Info */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                  {provider.name}
                </h3>
                <p className="text-sm text-gray-600 mb-2 line-clamp-1">
                  {provider.specialty}
                </p>
                <div className="flex items-center justify-between">
                  <RatingStars rating={provider.rating} size="sm" />
                  <span className="text-xs text-gray-500">
                    ({provider.reviewCount})
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-2 line-clamp-1">
                  {provider.location}
                </p>
                {/* Brand Name */}
                <p className="text-xs text-gray-400 mt-1 line-clamp-1">
                  {provider.brandName}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* View All Link */}
      <div className="text-center mt-12">
        <Link
          href="/brand"
          className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
        >
          View All Providers
          <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  );
}