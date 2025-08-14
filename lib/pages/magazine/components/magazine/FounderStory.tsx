'use client';

import { MagazineIssueSection, FounderStoryContent } from '../../types';
import Image from 'next/image';
import Link from 'next/link';
import { Instagram, Linkedin, Globe } from 'lucide-react';

interface FounderStoryProps {
  section: MagazineIssueSection;
  isContinuation?: boolean;
}

export default function FounderStory({ section, isContinuation = false }: FounderStoryProps) {
  const content = section.content as FounderStoryContent;
  
  return (
    <div className="h-full flex flex-col">
      {/* Header - only show on first page */}
      {!isContinuation && (
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{section.title}</h2>
          {section.subtitle && (
            <p className="text-lg text-gray-600">{section.subtitle}</p>
          )}
        </div>
      )}

      {/* Founder Profile */}
      <div className="flex flex-col md:flex-row gap-6 mb-6">
        {/* Founder Image */}
        <div className="flex-shrink-0">
          <div className="relative w-48 h-48 mx-auto md:mx-0">
            <Image
              src={content.founderImage}
              alt={content.founderName}
              fill
              className="object-cover rounded-full shadow-lg"
            />
          </div>
        </div>

        {/* Founder Info */}
        <div className="flex-1 text-center md:text-left">
          <h3 className="text-2xl font-bold text-gray-900">{content.founderName}</h3>
          <p className="text-lg text-glamlink-teal font-medium mb-2">{content.founderTitle}</p>
          
          {/* Company Info */}
          <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
            {content.companyLogo && (
              <div className="relative w-8 h-8">
                <Image
                  src={content.companyLogo}
                  alt={content.companyName}
                  fill
                  className="object-contain"
                />
              </div>
            )}
            <span className="font-semibold text-gray-700">{content.companyName}</span>
          </div>

          {/* Social Links */}
          {content.socialLinks && (
            <div className="flex gap-3 justify-center md:justify-start">
              {content.socialLinks.instagram && (
                <Link
                  href={content.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-5 h-5 text-gray-700" />
                </Link>
              )}
              {content.socialLinks.linkedin && (
                <Link
                  href={content.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-5 h-5 text-gray-700" />
                </Link>
              )}
              {content.socialLinks.website && (
                <Link
                  href={content.socialLinks.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
                  aria-label="Website"
                >
                  <Globe className="w-5 h-5 text-gray-700" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quote */}
      {content.quote && (
        <blockquote className="text-xl italic text-gray-700 text-center mb-6 px-8 relative">
          <span className="absolute -top-2 left-4 text-4xl text-glamlink-teal opacity-50">"</span>
          {content.quote}
          <span className="absolute -bottom-6 right-4 text-4xl text-glamlink-teal opacity-50">"</span>
        </blockquote>
      )}

      {/* Story */}
      <div className="flex-1">
        <div className="prose prose-sm max-w-none">
          <p className="whitespace-pre-wrap text-gray-700 leading-relaxed">
            {content.story}
          </p>
        </div>

        {/* Key Achievements */}
        {content.keyAchievements && content.keyAchievements.length > 0 && (
          <div className="mt-6">
            <h4 className="font-bold text-gray-900 mb-3">Key Achievements</h4>
            <ul className="space-y-2">
              {content.keyAchievements.map((achievement, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-glamlink-teal mr-2">•</span>
                  <span className="text-gray-700">{achievement}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Additional Images */}
        {content.images && content.images.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-4">
            {content.images.map((image, index) => (
              <figure key={index}>
                <div className="relative aspect-video">
                  <Image
                    src={image.url}
                    alt={image.alt}
                    fill
                    className="object-cover rounded-lg"
                  />
                </div>
                {image.caption && (
                  <figcaption className="text-xs text-gray-600 mt-1 text-center">
                    {image.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}