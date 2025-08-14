'use client';

import Image from 'next/image';
import { CoverProFeatureContent } from '../../types';
import MagazineLink from '../shared/MagazineLink';
import { 
  mergeUniversalStyleSettings, 
  getUniversalLayoutPreset,
  getAlignmentClass 
} from '../../config/universalStyles';
import { getImageUrl, getImageObjectFit, getImageObjectPosition } from '../../utils/imageCropUtils';

interface CoverProFeatureProps {
  content: CoverProFeatureContent;
  title?: string;
  subtitle?: string;
  backgroundColor?: string | { main?: string; hero?: string; journey?: string; achievements?: string; gallery?: string; };
}

export default function CoverProFeature({ content, title, subtitle, backgroundColor }: CoverProFeatureProps) {
  // Get merged style settings
  const styles = mergeUniversalStyleSettings(
    content,
    getUniversalLayoutPreset(content.headerLayout)
  );
  
  // Parse background colors
  const backgrounds = typeof backgroundColor === 'object' 
    ? backgroundColor 
    : { main: backgroundColor };
  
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
  
  const mainBgProps = getBackgroundProps(backgrounds?.main);
  const heroBgProps = getBackgroundProps(backgrounds?.hero);
  const journeyBgProps = getBackgroundProps(backgrounds?.journey);
  const achievementsBgProps = getBackgroundProps(backgrounds?.achievements);
  const galleryBgProps = getBackgroundProps(backgrounds?.gallery);
  
  return (
    <div className={mainBgProps.className || ''} style={mainBgProps.style}>
      {/* Header with dynamic styling */}
      {(title || subtitle) && (
        <div className="mb-8 px-8 pt-8">
          {title && (
            <h2 className={`
              ${styles.titleFontSize || 'text-3xl md:text-4xl'} 
              ${styles.titleFontFamily || 'font-serif'}
              ${styles.titleFontWeight || 'font-bold'}
              ${getAlignmentClass(styles.titleAlignment)}
              ${styles.titleColor || 'text-gray-900'}
              mb-2
            `}>
              {title}
            </h2>
          )}
          {subtitle && (
            <p className={`
              ${styles.subtitleFontSize || 'text-lg md:text-xl'} 
              ${styles.subtitleFontFamily || 'font-sans'}
              ${styles.subtitleFontWeight || 'font-medium'}
              ${getAlignmentClass(styles.subtitleAlignment)}
              ${styles.subtitleColor || 'text-gray-600'}
            `}>
              {subtitle}
            </p>
          )}
          {content.subtitle2 && (
            <p className={`
              ${styles.subtitle2FontSize || 'text-base'} 
              ${styles.subtitle2FontFamily || 'font-sans'}
              ${styles.subtitle2FontWeight || 'font-normal'}
              ${getAlignmentClass(styles.subtitle2Alignment)}
              ${styles.subtitle2Color || 'text-gray-500'}
              mt-1
            `}>
              {content.subtitle2}
            </p>
          )}
        </div>
      )}
      
      {/* Full-page cover image with text overlay */}
      <div className={`relative min-h-[600px] lg:min-h-[800px] ${heroBgProps.className || ''}`} style={heroBgProps.style}>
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
        
        {/* Cover text */}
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
            <blockquote className="text-lg lg:text-xl italic border-l-4 border-glamlink-gold pl-4 max-w-2xl">
              "{content.pullQuote}"
            </blockquote>
          )}
        </div>
      </div>

      {/* Interview/Story section */}
      <article className="max-w-4xl mx-auto px-8 py-12 lg:py-16">
        <div className={`rich-content max-w-none ${journeyBgProps.style ? 'rounded-lg p-6' : ''} ${journeyBgProps.className || ''}`} style={journeyBgProps.style}>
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
            
            <div className={content.professionalImage ? "lg:w-2/3" : "w-full"}>
              <h2 className="text-3xl font-bold mb-4">The Journey</h2>
              <div 
                className="rich-content max-w-none text-gray-700 [&_p]:!bg-transparent"
                dangerouslySetInnerHTML={{ __html: content.journey }}
              />
            </div>
          </div>

          {/* Niche & Specialty */}
          {content.niche && (
            <div className="mb-12">
              <h3 className="text-2xl font-bold mb-4 text-gray-900">
                Finding Their Niche
              </h3>
              <p className={`
                ${content.nicheTypography?.fontSize || 'text-base'} 
                ${content.nicheTypography?.fontFamily || 'font-sans'}
                ${content.nicheTypography?.fontWeight || 'font-normal'}
                ${content.nicheTypography?.fontStyle || ''}
                ${content.nicheTypography?.color || 'text-gray-700'}
                ${content.nicheTypography?.alignment === 'justify' ? 'text-justify' : 
                  content.nicheTypography?.alignment === 'center' ? 'text-center' :
                  content.nicheTypography?.alignment === 'right' ? 'text-right' : 'text-left'}
              `}>
                {content.niche}
              </p>
            </div>
          )}

          {/* How they use Glamlink */}
          {content.glamlinkUsage && (
            <div className="mb-12">
              <h3 className="text-2xl font-bold mb-4">Powered by Glamlink</h3>
              <p className="text-gray-700">{content.glamlinkUsage}</p>
            </div>
          )}

          {/* Key achievements */}
          {content.achievements && content.achievements.length > 0 && (
            <div className={`mb-12 ${achievementsBgProps.style ? 'rounded-lg p-6' : ''} ${achievementsBgProps.className || ''}`} style={achievementsBgProps.style}>
              <h3 className="text-2xl font-bold mb-4">Key Achievements</h3>
              <ul className="space-y-2">
                {content.achievements.map((achievement, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-glamlink-teal mr-2">★</span>
                    <span className="text-gray-700">{achievement}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Photo Gallery */}
          {content.photoGallery && content.photoGallery.images && content.photoGallery.images.length > 0 && (
            <div className={`mb-12 ${galleryBgProps.style ? 'rounded-lg p-6' : ''} ${galleryBgProps.className || ''}`} style={galleryBgProps.style}>
              <h3 className="text-2xl font-bold mb-6">{content.photoGallery.title || 'Photo Gallery'}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {content.photoGallery.images.map((image, index) => (
                  <div key={index} className="group">
                    <div className="relative aspect-square overflow-hidden rounded-lg">
                      <Image
                        src={getImageUrl(image.url) || '/images/placeholder.png'}
                        alt={image.alt}
                        fill
                        className={`${getImageObjectFit(image.url) === 'cover' ? 'object-cover' : 'object-contain'} transition-transform duration-300 group-hover:scale-105`}
                        style={{
                          objectPosition: getImageObjectPosition(image.url)
                        }}
                      />
                    </div>
                    {image.caption && (
                      <p className="mt-2 text-sm text-gray-600 text-center">{image.caption}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Social links */}
          {content.socialLinks && (
            <div className="flex gap-4 pt-8 border-t">
              {content.socialLinks.instagram && (
                <MagazineLink
                  field={content.socialLinks.instagram}
                  className="text-gray-600 hover:text-glamlink-teal transition-colors"
                >
                  Instagram
                </MagazineLink>
              )}
              {content.socialLinks.website && (
                <MagazineLink
                  field={content.socialLinks.website}
                  className="text-gray-600 hover:text-glamlink-teal transition-colors"
                >
                  Website
                </MagazineLink>
              )}
              {content.socialLinks.glamlinkProfile && (
                <MagazineLink
                  field={content.socialLinks.glamlinkProfile}
                  className="text-glamlink-teal hover:text-glamlink-purple transition-colors font-medium"
                  target="_self"
                >
                  View on Glamlink
                </MagazineLink>
              )}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}