'use client';

import Image from 'next/image';
import { RisingStarContent } from '../../types';
import MagazineLink from '../shared/MagazineLink';
import { 
  mergeUniversalStyleSettings, 
  getUniversalLayoutPreset,
  getAlignmentClass 
} from '../../config/universalStyles';
import { getImageUrl, getImageObjectFit, getImageObjectPosition } from '../../utils/imageCropUtils';

interface RisingStarProps {
  content: RisingStarContent;
  title?: string;
  subtitle?: string;
  backgroundColor?: string | { main?: string; bio?: string; quote?: string; gallery?: string; accolades?: string; socialMedia?: string; };
}

export default function RisingStar({ content, title, subtitle, backgroundColor }: RisingStarProps) {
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
  const bioBgProps = getBackgroundProps(backgrounds?.bio);
  const quoteBgProps = getBackgroundProps(backgrounds?.quote);
  const galleryBgProps = getBackgroundProps(backgrounds?.gallery);
  const accoladesBgProps = getBackgroundProps(backgrounds?.accolades);
  const socialMediaBgProps = getBackgroundProps(backgrounds?.socialMedia);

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

      {/* Hero Section - Asymmetric Split Layout or Full Width with Quote Overlay */}
      <div className="relative overflow-hidden">
        {/* Star decorations */}
        <div className="absolute top-0 left-0 text-gray-200 opacity-30 text-6xl">★</div>
        <div className="absolute top-20 right-10 text-gray-200 opacity-30 text-4xl">✦</div>
        <div className="absolute bottom-10 left-20 text-gray-200 opacity-30 text-5xl">★</div>

        <div className="max-w-7xl mx-auto px-8 py-6">
          {content.quoteOverImage && content.quote && content.starImage ? (
            // Full-width image with quote card overlay layout
            <>
              <div className="relative">
                <div 
                  className="relative rounded-lg overflow-hidden shadow-xl"
                  style={{
                    height: content.starImageHeight || 'auto',
                    aspectRatio: content.starImageHeight ? 'auto' : '16/9'
                  }}
                >
                  <Image
                    src={getImageUrl(content.starImage)}
                    alt={content.starName}
                    fill
                    className={getImageObjectFit(content.starImage) === 'cover' ? 'object-cover' : 'object-contain'}
                    style={{
                      objectPosition: getImageObjectPosition(content.starImage)
                    }}
                  />
                  
                  {/* Quote Card Overlay - positioned at bottom */}
                  <div className="absolute inset-x-0 bottom-0 flex justify-center p-8">
                    <div className={`rounded-xl p-6 relative max-w-md shadow-2xl backdrop-blur-sm ${quoteBgProps.className || 'bg-gray-100/95'}`} style={quoteBgProps.style}>
                      <div className="absolute top-2 left-2 text-4xl text-gray-400 opacity-50">"</div>
                      <blockquote className="text-lg italic text-gray-800 font-serif pl-8 pr-4">
                        {content.quote}
                      </blockquote>
                      {content.quoteAuthor && (
                        <p className="text-right mt-3 text-gray-600">— {content.quoteAuthor}</p>
                      )}
                      <div className="absolute bottom-2 right-2 text-4xl text-gray-400 opacity-50">"</div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Bio Card below the image if it exists */}
              {content.bio && (
                <div className="mt-8 max-w-3xl mx-auto">
                  <div className={`rounded-xl shadow-lg p-6 relative overflow-hidden ${bioBgProps.className || 'bg-white'}`} style={bioBgProps.style}>
                    <div className="absolute top-0 right-0 text-gray-100 text-8xl opacity-50">★</div>
                    <h3 className="text-2xl font-semibold mb-3 text-gray-900 relative z-10">About</h3>
                    <p className="text-gray-700 leading-relaxed relative z-10">{content.bio}</p>
                  </div>
                </div>
              )}
            </>
          ) : (
            // Original two-column layout
            <div className={`grid gap-8 items-center ${
              content.bio || content.quote ? 'lg:grid-cols-2' : 'lg:grid-cols-1'
            }`}>
              {/* Left side - Image only */}
              <div className="relative">
                {content.starImage && (
                  <div className="relative">
                    <div 
                      className={`relative rounded-lg overflow-hidden shadow-xl ${
                        !content.bio && !content.quote ? 'max-w-2xl mx-auto' : ''
                      }`}
                      style={{
                        height: content.starImageHeight || 'auto',
                        aspectRatio: content.starImageHeight ? 'auto' : '3/4'
                      }}
                    >
                      <Image
                        src={getImageUrl(content.starImage)}
                        alt={content.starName}
                        fill
                        className={getImageObjectFit(content.starImage) === 'cover' ? 'object-cover' : 'object-contain'}
                        style={{
                          objectPosition: getImageObjectPosition(content.starImage)
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Right side - Bio and Quote (only show if at least one has content) */}
              {(content.bio || content.quote) && (
                <div className="space-y-6">
                  {/* Bio Card - only show if bio exists */}
                  {content.bio && (
                    <div className={`rounded-xl shadow-lg p-6 relative overflow-hidden ${bioBgProps.className || 'bg-white'}`} style={bioBgProps.style}>
                      <div className="absolute top-0 right-0 text-gray-100 text-8xl opacity-50">★</div>
                      <h3 className="text-2xl font-semibold mb-3 text-gray-900 relative z-10">About</h3>
                      <p className="text-gray-700 leading-relaxed relative z-10">{content.bio}</p>
                    </div>
                  )}

                  {/* Quote Box - only show if quote exists and not overlaid on image */}
                  {content.quote && !content.quoteOverImage && (
                    <div className={`rounded-xl p-6 relative ${quoteBgProps.className || 'bg-gray-100'}`} style={quoteBgProps.style}>
                      <div className="absolute top-2 left-2 text-4xl text-gray-400 opacity-50">"</div>
                      <blockquote className="text-lg italic text-gray-800 font-serif pl-8 pr-4">
                        {content.quote}
                      </blockquote>
                      {content.quoteAuthor && (
                        <p className="text-right mt-3 text-gray-600">— {content.quoteAuthor}</p>
                      )}
                      <div className="absolute bottom-2 right-2 text-4xl text-gray-400 opacity-50">"</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          
          {/* Name and Title - Full Width Below Grid */}
          <div className="mt-8 text-center">
            <h1 className="text-4xl lg:text-5xl font-bold text-glamlink-teal">
              {content.starName}
            </h1>
            {content.starTitle && (
              <p className="text-xl text-gray-600 mt-4">
                {content.starTitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-5xl mx-auto px-8 py-8">
        {content.contentTitle && (
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            {content.contentTitle}
          </h2>
        )}
        <div 
          className="rich-content max-w-none text-gray-700"
          dangerouslySetInnerHTML={{ __html: content.content }}
        />
      </div>

      {/* Accolades Section */}
      {content.accolades && content.accolades.length > 0 && (
        <div className={`py-12 ${accoladesBgProps.className || 'bg-gradient-to-b from-gray-50 to-white'}`} style={accoladesBgProps.style}>
          <div className="max-w-6xl mx-auto px-8">
            <h3 className="text-3xl lg:text-4xl font-bold text-center mb-12 text-gray-900">
              {content.accoladesTitle || 'Achievements & Recognition'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {content.accolades.map((accolade, index) => {
                // Icon mapping for predefined icon names
                const iconMap: { [key: string]: string } = {
                  'trophy': '🏆',
                  'star': '⭐',
                  'medal': '🥇',
                  'award': '🎖️',
                  'sparkle': '✨',
                  'crown': '👑',
                  'shine': '🌟',
                  'badge': '🏅',
                  'heart': '❤️',
                  'fire': '🔥',
                  'rocket': '🚀',
                  'gem': '💎',
                  'check': '✅',
                  'celebration': '🎉',
                  'thumbsup': '👍',
                  'clap': '👏',
                  'target': '🎯',
                  'lightbulb': '💡',
                  'key': '🔑',
                  'gift': '🎁'
                };
                
                // Determine which icon to use
                let displayIcon = '🏆'; // Default icon
                
                if (typeof accolade === 'object' && accolade.icon) {
                  // Check if it's a predefined icon name or direct emoji
                  displayIcon = iconMap[accolade.icon.toLowerCase()] || accolade.icon;
                }
                
                return (
                  <div 
                    key={index} 
                    className="group relative"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-glamlink-teal/20 to-glamlink-purple/20 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="relative bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-8 flex flex-col items-center justify-center min-h-[200px] border border-gray-100">
                      {/* Icon container with background circle */}
                      <div className="relative mb-4">
                        <div className="absolute inset-0 bg-gradient-to-br from-glamlink-teal/10 to-glamlink-purple/10 rounded-full blur-md" />
                        <div className="relative text-5xl lg:text-6xl transform group-hover:scale-110 transition-transform duration-300">
                          {displayIcon}
                        </div>
                      </div>
                      
                      {/* Achievement text */}
                      <p className="text-gray-800 font-semibold text-center text-base lg:text-lg leading-relaxed">
                        {typeof accolade === 'string' ? accolade : accolade.title}
                      </p>
                      
                      {/* Optional subtitle/description if using enhanced structure */}
                      {typeof accolade === 'object' && accolade.description && (
                        <p className="text-gray-600 text-sm text-center mt-2">
                          {accolade.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Photo Gallery */}
      {content.photoGallery && content.photoGallery.images && content.photoGallery.images.length > 0 && (
        <div className={`max-w-7xl mx-auto px-8 py-8 ${galleryBgProps.className || ''}`} style={galleryBgProps.style}>
          <h3 className="text-3xl font-bold text-center mb-8 text-gray-900">
            {content.photoGallery.title || 'Gallery'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {content.photoGallery.images.map((image, index) => (
              <div key={index} className="group">
                <div className="relative w-full aspect-square overflow-hidden rounded-lg shadow-md bg-gray-100">
                  <Image
                    src={getImageUrl(image.url) || '/images/placeholder.png'}
                    alt={image.alt || `Gallery image ${index + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className={`${getImageObjectFit(image.url) === 'cover' ? 'object-cover' : 'object-contain'} transition-transform duration-300 group-hover:scale-105`}
                    style={{
                      objectPosition: getImageObjectPosition(image.url)
                    }}
                    priority={index < 3}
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

      {/* Social Links Footer */}
      {content.socialLinks && (
        (() => {
          // Helper function to check if a link has a valid URL
          const hasValidUrl = (link: any): boolean => {
            if (!link) return false;
            if (typeof link === 'string') return link.trim() !== '';
            if (typeof link === 'object' && 'url' in link) {
              return link.url && link.url.trim() !== '';
            }
            return false;
          };

          // Check if any social links have valid URLs
          const hasAnyValidLinks = 
            hasValidUrl(content.socialLinks.instagram) ||
            hasValidUrl(content.socialLinks.website) ||
            hasValidUrl(content.socialLinks.glamlinkProfile);

          // Only render the section if there are valid links
          if (!hasAnyValidLinks) return null;

          return (
            <div className={`py-8 ${socialMediaBgProps.className || 'bg-gray-100'}`} style={socialMediaBgProps.style}>
              <div className="max-w-4xl mx-auto px-8">
                <h4 className="text-center text-lg font-semibold text-gray-700 mb-4">Connect with {content.starName}</h4>
                <div className="flex justify-center gap-6">
                  {hasValidUrl(content.socialLinks.instagram) && (
                    <MagazineLink
                      field={content.socialLinks.instagram}
                      className="px-6 py-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow text-gray-700 hover:text-glamlink-teal"
                    >
                      Instagram
                    </MagazineLink>
                  )}
                  {hasValidUrl(content.socialLinks.website) && (
                    <MagazineLink
                      field={content.socialLinks.website}
                      className="px-6 py-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow text-gray-700 hover:text-glamlink-teal"
                    >
                      Website
                    </MagazineLink>
                  )}
                  {hasValidUrl(content.socialLinks.glamlinkProfile) && (
                    <MagazineLink
                      field={content.socialLinks.glamlinkProfile}
                      className="px-6 py-2 bg-glamlink-teal text-white rounded-full shadow-md hover:shadow-lg transition-shadow hover:bg-glamlink-teal-dark"
                      target="_self"
                    >
                      View on Glamlink
                    </MagazineLink>
                  )}
                </div>
              </div>
            </div>
          );
        })()
      )}
    </div>
  );
}