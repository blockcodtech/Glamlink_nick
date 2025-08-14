'use client';

import Image from 'next/image';
import Link from 'next/link';
import { CoverProFeatureContent } from '../../types';
import { 
  mergeUniversalStyleSettings, 
  getUniversalLayoutPreset,
  getAlignmentClass 
} from '../../config/universalStyles';
import { getImageUrl, getImageObjectFit, getImageObjectPosition } from '../../utils/imageCropUtils';

interface CoverProFeatureProps {
  content: CoverProFeatureContent;
  backgroundColor?: string;
}

export default function CoverProFeature({ content, backgroundColor }: CoverProFeatureProps) {
  // Get merged style settings
  const styles = mergeUniversalStyleSettings(
    content,
    getUniversalLayoutPreset(content.headerLayout)
  );

  // Check if a value is a Tailwind class
  const isTailwindClass = (value?: string) => {
    return value && (value.startsWith('bg-') || value.includes(' bg-') || value.includes('from-') || value.includes('to-'));
  };
  
  // Apply background style or class
  const getBackgroundProps = (bgValue?: string) => {
    if (!bgValue || bgValue === 'transparent') return {};
    if (isTailwindClass(bgValue)) {
      return { className: bgValue };
    }
    return { style: { background: bgValue } };
  };
  
  const mainBgProps = getBackgroundProps(backgroundColor);

  return (
    <div {...mainBgProps} className={mainBgProps?.className || 'bg-white'}>
      {/* Full-page cover image with text overlay */}
      <div className="relative min-h-[600px] lg:min-h-[800px]">
        <Image
          src={getImageUrl(content.coverImage) || '/images/placeholder.png'}
          alt={content.coverImageAlt}
          fill
          className={getImageObjectFit(content.coverImage) === 'cover' ? 'object-cover' : 'object-contain'}
          style={{
            objectPosition: getImageObjectPosition(content.coverImage)
          }}
          priority
        />
        
        {/* Gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        
        {/* Cover text with dynamic styling */}
        <div className="absolute bottom-0 left-0 right-0 p-8 lg:p-16 text-white">
          <h1 className={`
            ${styles.titleFontSize || 'text-4xl lg:text-6xl'} 
            ${styles.titleFontFamily || 'font-bold'}
            ${getAlignmentClass(styles.titleAlignment)}
            mb-4
          `}>
            {content.professionalName}
          </h1>
          <p className={`
            ${styles.subtitleFontSize || 'text-xl lg:text-2xl'} 
            ${styles.subtitleFontFamily || 'font-light'}
            ${getAlignmentClass(styles.subtitleAlignment)}
            mb-6
          `}>
            {content.professionalTitle}
          </p>
          {content.pullQuote && (
            <blockquote className={`
              ${styles.bodyFontSize || 'text-lg lg:text-xl'} 
              ${styles.bodyFontFamily || 'font-serif'}
              italic border-l-4 border-glamlink-gold pl-4 max-w-2xl
              ${styles.titleAlignment === 'center' ? 'mx-auto' : 
                styles.titleAlignment === 'right' ? 'ml-auto' : ''}
            `}>
              "{content.pullQuote}"
            </blockquote>
          )}
        </div>
      </div>

      {/* Interview/Story section */}
      <article className="max-w-4xl mx-auto px-8 py-12 lg:py-16">
        <div className={`rich-content max-w-none 
          ${styles.bodyFontFamily || ''} 
          ${styles.bodyColor || 'text-gray-700'}
        `}>
          {/* Professional details */}
          <div className="flex flex-col lg:flex-row gap-8 mb-12">
            {content.professionalImage && (
              <div className="lg:w-1/3">
                <div className="relative aspect-[3/4] rounded-lg overflow-hidden">
                  <Image
                    src={getImageUrl(content.professionalImage) || '/images/placeholder.png'}
                    alt={content.professionalName}
                    fill
                    className={getImageObjectFit(content.professionalImage) === 'cover' ? 'object-cover' : 'object-contain'}
                    style={{
                      objectPosition: getImageObjectPosition(content.professionalImage)
                    }}
                  />
                </div>
              </div>
            )}
            
            <div className="lg:w-2/3">
              <h2 className={`
                text-2xl font-bold mb-4 
                ${styles.titleColor || 'text-gray-900'}
              `}>
                The Journey
              </h2>
              <div 
                className={`
                  rich-content max-w-none
                  ${styles.bodyFontSize || 'text-base'} 
                  ${styles.bodyLineHeight || 'leading-relaxed'}
                  ${styles.bodyColor || 'text-gray-700'}
                `}
                dangerouslySetInnerHTML={{ __html: content.journey }}
              />
              
              {content.niche && (
                <div className="mt-6 p-4 bg-glamlink-purple/5 rounded-lg">
                  <h3 className="font-semibold text-glamlink-purple mb-2">Specialty</h3>
                  <p className={styles.bodyColor || 'text-gray-700'}>{content.niche}</p>
                </div>
              )}
            </div>
          </div>

          {/* Achievements */}
          {content.achievements && content.achievements.length > 0 && (
            <div className="mb-12">
              <h2 className={`
                text-2xl font-bold mb-4
                ${styles.titleColor || 'text-gray-900'}
              `}>
                Key Achievements
              </h2>
              <ul className="space-y-2">
                {content.achievements.map((achievement, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-glamlink-gold mr-2">✓</span>
                    <span className={styles.bodyColor || 'text-gray-700'}>{achievement}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* How they use Glamlink */}
          {content.glamlinkUsage && (
            <div className="mb-12 p-6 bg-gradient-to-r from-glamlink-teal/10 to-glamlink-purple/10 rounded-lg">
              <h2 className={`
                text-2xl font-bold mb-4
                ${styles.titleColor || 'text-gray-900'}
              `}>
                Using Glamlink
              </h2>
              <p className={`
                ${styles.bodyFontSize || 'text-base'}
                ${styles.bodyLineHeight || 'leading-relaxed'}
                ${styles.bodyColor || 'text-gray-700'}
              `}>
                {content.glamlinkUsage}
              </p>
            </div>
          )}

          {/* Social links */}
          {content.socialLinks && (
            <div className="flex flex-wrap gap-4 justify-center mt-12 pt-8 border-t">
              {content.socialLinks.instagram && (
                <Link
                  href={content.socialLinks.instagram}
                  target="_blank"
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full hover:opacity-90 transition-opacity"
                >
                  <span>Instagram</span>
                </Link>
              )}
              {content.socialLinks.website && (
                <Link
                  href={content.socialLinks.website}
                  target="_blank"
                  className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-full hover:bg-gray-700 transition-colors"
                >
                  <span>Website</span>
                </Link>
              )}
              {content.socialLinks.glamlinkProfile && (
                <Link
                  href={content.socialLinks.glamlinkProfile}
                  target="_blank"
                  className="flex items-center gap-2 px-4 py-2 bg-glamlink-teal text-white rounded-full hover:bg-glamlink-teal-dark transition-colors"
                >
                  <span>Glamlink Profile</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}