'use client';

import Image from 'next/image';
import { MariesCornerContent } from '../../types';
import MagazineLink from '../shared/MagazineLink';
import { 
  getUniversalLayoutPreset,
  mergeUniversalStyleSettings,
  getAlignmentClass
} from '../../config/universalStyles';
import { getImageUrl, getImageObjectFit, getImageObjectPosition } from '../../utils/imageCropUtils';

interface MariesCornerProps {
  title: string;
  subtitle?: string;
  content: MariesCornerContent;
  backgroundColor?: string | { 
    main?: string; 
    introProfile?: string;
    quoteSection?: string; 
    articleSection?: string; 
    sidebar?: string; 
    mariesPicks?: string;
    numberedTips?: string;
    photoGallery?: string;
    socialFollow?: string;
  };
}

// Helper function to map Tailwind color classes to drop cap color classes
function getDropCapColorClass(colorClass: string): string {
  const colorMap: Record<string, string> = {
    'text-glamlink-purple': 'drop-cap-color-purple',
    'text-glamlink-teal': 'drop-cap-color-teal',
    'text-gray-900': 'drop-cap-color-black',
    'text-gray-600': 'drop-cap-color-gray',
  };
  return colorMap[colorClass] || '';
}

// Helper function to extract YouTube video ID and create embed URL
function getYouTubeEmbedUrl(url: string): string {
  if (!url) return '';
  
  // Extract video ID from various YouTube URL formats
  let videoId = '';
  
  // Handle youtube.com/watch?v=VIDEO_ID format
  const watchMatch = url.match(/[?&]v=([^&]+)/);
  if (watchMatch) {
    videoId = watchMatch[1];
  }
  
  // Handle youtu.be/VIDEO_ID format
  const shortMatch = url.match(/youtu\.be\/([^?]+)/);
  if (shortMatch) {
    videoId = shortMatch[1];
  }
  
  // Handle youtube.com/embed/VIDEO_ID format
  const embedMatch = url.match(/youtube\.com\/embed\/([^?]+)/);
  if (embedMatch) {
    videoId = embedMatch[1];
  }
  
  // If we found a video ID, return the embed URL
  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}`;
  }
  
  // If it's already an embed URL, return as is
  if (url.includes('youtube.com/embed/')) {
    return url;
  }
  
  // Fallback - return empty string if we can't parse the URL
  return '';
}

export default function MariesCorner({ title, subtitle, content, backgroundColor }: MariesCornerProps) {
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
  const introProfileBgProps = getBackgroundProps(backgrounds?.introProfile);
  const quoteBgProps = getBackgroundProps(backgrounds?.quoteSection);
  const articleBgProps = getBackgroundProps(backgrounds?.articleSection);
  const sidebarBgProps = getBackgroundProps(backgrounds?.sidebar);
  const mariesPicksBgProps = getBackgroundProps(backgrounds?.mariesPicks);
  const numberedTipsBgProps = getBackgroundProps(backgrounds?.numberedTips);
  const photoGalleryBgProps = getBackgroundProps(backgrounds?.photoGallery);
  const socialFollowBgProps = getBackgroundProps(backgrounds?.socialFollow);
  // Check if content exists and has required fields
  if (!content || !content.mainStory) {
    return (
      <div className={`py-12 px-4 md:px-8 ${mainBgProps.className || ''}`} style={mainBgProps.style}>
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-500">Marie's Corner content is missing or incomplete.</p>
        </div>
      </div>
    );
  }

  const badgeText = content.badgeText || 'FOUNDING PRO';
  const showAuthorInHeader = content.showAuthorInHeader !== false; // Default to true
  
  // Helper function to get image position
  const getImagePosition = () => {
    if (content.authorImagePosition === 'custom' && 
        content.authorImagePositionX !== undefined && 
        content.authorImagePositionY !== undefined) {
      return `${content.authorImagePositionX}% ${content.authorImagePositionY}%`;
    }
    return content.authorImagePosition || 'center';
  };
  
  // Get layout settings using universal styles
  const preset = getUniversalLayoutPreset(content.headerLayout);
  const styles = mergeUniversalStyleSettings(content, preset);
  
  // Define author image sizes
  const authorImageSizes = {
    small: { width: 'w-12', height: 'h-12' },
    medium: { width: 'w-16', height: 'h-16' },
    large: { width: 'w-20', height: 'h-20' },
    xl: { width: 'w-24', height: 'h-24' }
  };
  
  // Get author image size - use custom dimensions if provided, otherwise use preset
  const useCustomSize = (content.authorImageSize && content.authorImageSize === 'custom') || (content.authorImageWidth && content.authorImageHeight);
  const imageSize = useCustomSize 
    ? { width: '', height: '' } // We'll use inline styles for custom sizes
    : authorImageSizes[content.authorImageSize as keyof typeof authorImageSizes] || authorImageSizes.medium;
  
  // Get custom dimensions
  const customDimensions = useCustomSize 
    ? {
        width: content.authorImageWidth || 80,
        height: content.authorImageHeight || 80
      }
    : null;

  return (
    <div className={`py-12 px-4 md:px-8 ${mainBgProps.className || ''}`} style={mainBgProps.style}>
      <div className="max-w-7xl mx-auto">
        {/* Header with title/subtitle on left and author on right */}
        <div className="mb-8">
          <div className={`flex flex-col-reverse sm:flex-row justify-between items-start gap-4 ${introProfileBgProps.style ? 'rounded-lg p-4' : ''} ${introProfileBgProps.className || ''}`} style={introProfileBgProps.style}>
            {/* Title and Subtitle */}
            <div className="flex-1 w-full sm:w-auto">
              <h2 className={`
                ${styles.titleFontSize || 'text-3xl md:text-4xl'} 
                ${styles.titleFontFamily || 'font-sans'}
                ${styles.titleFontWeight || 'font-bold'}
                ${getAlignmentClass(styles.titleAlignment)}
                ${styles.titleColor || 'text-gray-900'}
                mb-2
              `}>
                {title}
              </h2>
              {subtitle && (
                <p className={`
                  ${styles.subtitleFontSize || 'text-lg md:text-xl'} 
                  ${styles.subtitleFontFamily || 'font-sans'}
                  ${styles.subtitleFontWeight || 'font-medium'}
                  ${getAlignmentClass(styles.subtitleAlignment)}
                  ${styles.subtitleColor || 'text-glamlink-purple'}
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
            
            {/* Author Info in Header (if enabled) */}
            {showAuthorInHeader && (
              <div className="flex-shrink-0 mx-auto sm:mx-0">
                <div className="relative">
                  {/* Container with background color */}
                  <div 
                    className={`relative ${!useCustomSize ? `${imageSize.width} ${imageSize.height}` : ''} rounded-full ${content.authorImageBackground || 'bg-[#f5e6d3]'} p-1`}
                    style={customDimensions ? { 
                      width: `${customDimensions.width}px`, 
                      height: `${customDimensions.height}px` 
                    } : undefined}>
                    {content.mainStory.authorImage ? (
                      <div className={`relative w-full h-full rounded-full overflow-hidden`}>
                        <Image
                          src={getImageUrl(content.mainStory.authorImage) || '/images/placeholder.png'}
                          alt={content.mainStory.authorName}
                          fill
                          className={getImageObjectFit(content.mainStory.authorImage) === 'cover' ? 'object-cover' : 'object-contain'}
                          style={{ objectPosition: getImageObjectPosition(content.mainStory.authorImage) || getImagePosition() }}
                        />
                      </div>
                    ) : (
                      <div className={`w-full h-full rounded-full bg-glamlink-purple/10 flex items-center justify-center`}>
                        <span className="text-xl font-bold text-glamlink-purple">
                          {content.mainStory.authorName[0]}
                        </span>
                      </div>
                    )}
                    
                    {/* Badge positioned at bottom */}
                    <div className={`absolute ${
                      content.authorBadgePosition === 'bottom-left' ? 'bottom-0 left-0' :
                      content.authorBadgePosition === 'bottom-right' ? 'bottom-0 right-0' :
                      'bottom-0 left-1/2 transform -translate-x-1/2'
                    }`}>
                      <div className={`
                        bg-black text-white font-bold rounded whitespace-nowrap
                        ${content.badgeFontSize || 'text-xs'}
                        ${content.badgePadding || 'px-3 py-1'}
                        ${content.badgeWidth === 'fixed' ? 'min-w-[100px] text-center' : ''}
                      `}>
                        {badgeText}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Article Video - Full width above all content */}
        {content.mainStory.articleVideoType && content.mainStory.articleVideoType !== 'none' && (content.mainStory.articleVideo || content.mainStory.articleVideoUrl) && (
          <div className="mb-8">
            {content.mainStory.articleVideoType === 'youtube' && content.mainStory.articleVideoUrl ? (
              <div className="relative w-full" style={{ paddingBottom: '56.25%' /* 16:9 aspect ratio */ }}>
                <iframe
                  src={getYouTubeEmbedUrl(content.mainStory.articleVideoUrl)}
                  className="absolute top-0 left-0 w-full h-full rounded-lg shadow-lg"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : content.mainStory.articleVideo ? (
              <video 
                src={content.mainStory.articleVideo}
                controls
                className="w-full rounded-lg shadow-lg"
                style={{ maxHeight: '500px' }}
              >
                Your browser does not support the video tag.
              </video>
            ) : null}
          </div>
        )}

        {/* Two-column layout (or single-column if enabled) */}
        <div className={`grid grid-cols-1 ${!content.enableSingleColumn ? 'lg:grid-cols-[3fr_2fr]' : ''} gap-8`}>
          {/* Main Story Column */}
          <div className="space-y-6">
            {/* Quote Section with Background Image */}
            <div className="relative rounded-lg overflow-hidden mb-8">
              {/* Background Image */}
              {content.mainStory.backgroundImage && (
                <div className="absolute inset-0">
                  <Image
                    src={getImageUrl(content.mainStory.backgroundImage) || '/images/placeholder.png'}
                    alt="Background"
                    fill
                    className={getImageObjectFit(content.mainStory.backgroundImage) === 'cover' ? 'object-cover' : 'object-contain'}
                    style={{
                      objectPosition: getImageObjectPosition(content.mainStory.backgroundImage)
                    }}
                  />
                  {/* Dark overlay for text readability */}
                  <div className="absolute inset-0 bg-black/50" />
                </div>
              )}
              
              {/* Content on top of background */}
              <div className={`relative z-10 ${
                content.quoteAlignment === 'bottom-center' 
                  ? 'min-h-[400px] flex flex-col justify-end p-8' 
                  : 'p-8 md:p-12'
              } ${quoteBgProps.className || ''}`} style={quoteBgProps.style}>
                {showAuthorInHeader ? (
                  // If author is in header, just show the quote
                  <blockquote className={`${
                    content.quoteAlignment === 'center' ? 'text-center' :
                    content.quoteAlignment === 'bottom-center' ? 'text-center' :
                    'text-left'
                  }`}>
                    {content.quoteStyle === 'inline' ? (
                      // Inline quotes style
                      <p className={`text-2xl md:text-3xl font-serif leading-relaxed ${
                        content.quoteTextColor || (content.mainStory.backgroundImage ? 'text-white' : 'text-gray-800')
                      }`}>
                        "{content.mainStory.title}"
                      </p>
                    ) : (
                      // Decorative quotes style
                      <div className="relative">
                        <span className={`absolute -top-4 -left-2 text-6xl font-serif ${
                          content.mainStory.backgroundImage ? 'text-white/30' : 'text-glamlink-purple/20'
                        }`}>"</span>
                        <p className={`text-2xl md:text-3xl italic font-serif leading-relaxed pl-8 pr-8 ${
                          content.quoteTextColor || (content.mainStory.backgroundImage ? 'text-white' : 'text-gray-800')
                        }`}>
                          {content.mainStory.title}
                        </p>
                        <span className={`absolute -bottom-8 right-0 text-6xl font-serif rotate-180 ${
                          content.mainStory.backgroundImage ? 'text-white/30' : 'text-glamlink-purple/20'
                        }`}>"</span>
                      </div>
                    )}
                  </blockquote>
                ) : (
                  // Original layout with author in quote section
                  <div className="flex justify-between items-start gap-6">
                    {/* Large Quote/Title */}
                    <blockquote className="relative flex-1">
                      {content.quoteStyle === 'inline' ? (
                        <p className={`text-2xl md:text-3xl font-serif leading-relaxed ${
                          content.quoteTextColor || (content.mainStory.backgroundImage ? 'text-white' : 'text-gray-800')
                        }`}>
                          "{content.mainStory.title}"
                        </p>
                      ) : (
                        <>
                          <span className={`absolute -top-4 -left-2 text-6xl font-serif ${
                            content.mainStory.backgroundImage ? 'text-white/30' : 'text-glamlink-purple/20'
                          }`}>"</span>
                          <p className={`text-2xl md:text-3xl italic font-serif leading-relaxed pl-8 ${
                            content.quoteTextColor || (content.mainStory.backgroundImage ? 'text-white' : 'text-gray-800')
                          }`}>
                            {content.mainStory.title}
                          </p>
                          <span className={`absolute -bottom-8 right-0 text-6xl font-serif rotate-180 ${
                            content.mainStory.backgroundImage ? 'text-white/30' : 'text-glamlink-purple/20'
                          }`}>"</span>
                        </>
                      )}
                    </blockquote>

                    {/* Author Bio */}
                    <div className="flex-shrink-0">
                      <div className="relative">
                        {/* Container with background color */}
                        <div 
                          className={`relative ${!useCustomSize ? `${imageSize.width} ${imageSize.height}` : ''} rounded-full ${content.authorImageBackground || 'bg-[#f5e6d3]'} p-1 mx-auto`}
                          style={customDimensions ? { 
                            width: `${customDimensions.width}px`, 
                            height: `${customDimensions.height}px` 
                          } : undefined}>
                          {content.mainStory.authorImage ? (
                            <div className={`relative w-full h-full rounded-full overflow-hidden`}>
                              <Image
                                src={getImageUrl(content.mainStory.authorImage) || '/images/placeholder.png'}
                                alt={content.mainStory.authorName}
                                fill
                                className={getImageObjectFit(content.mainStory.authorImage) === 'cover' ? 'object-cover' : 'object-contain'}
                                style={{ objectPosition: getImageObjectPosition(content.mainStory.authorImage) || getImagePosition() }}
                              />
                            </div>
                          ) : (
                            <div className={`w-full h-full rounded-full bg-glamlink-purple/10 flex items-center justify-center`}>
                              <span className="text-2xl font-bold text-glamlink-purple">
                                {content.mainStory.authorName[0]}
                              </span>
                            </div>
                          )}
                          
                          {/* Badge positioned at bottom */}
                          <div className={`absolute ${
                            content.authorBadgePosition === 'bottom-left' ? 'bottom-0 left-0' :
                            content.authorBadgePosition === 'bottom-right' ? 'bottom-0 right-0' :
                            'bottom-0 left-1/2 transform -translate-x-1/2'
                          }`}>
                            <div className={`
                              bg-black text-white font-bold rounded whitespace-nowrap
                              ${content.badgeFontSize || 'text-xs'}
                              ${content.badgePadding || 'px-3 py-1'}
                              ${content.badgeWidth === 'fixed' ? 'min-w-[100px] text-center' : ''}
                            `}>
                              {badgeText}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            {/* Article Container */}
            <article className={`${articleBgProps.style ? 'rounded-lg p-6 overflow-hidden' : ''} ${articleBgProps.className || ''}`} style={articleBgProps.style}>
              {/* Article Title - Only show if provided */}
              {content.mainStory.articleTitle && (
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  {content.mainStory.articleTitle}
                </h3>
              )}

              {/* Main Content */}
              <div className="rich-content max-w-none">
                <div className={`
                  whitespace-pre-wrap 
                  ${styles.bodyFontSize || 'text-base'}
                  ${styles.bodyFontFamily || 'font-sans'}
                  ${styles.bodyFontWeight || 'font-normal'}
                  ${styles.bodyLineHeight || 'leading-relaxed'}
                  ${styles.bodyColor || 'text-gray-700'}
                  ${content.enableDropCap ? 'drop-cap-container' : ''}
                  ${content.enableDropCap ? `drop-cap-${content.dropCapStyle || 'classic'}` : ''}
                  ${content.enableDropCap && content.dropCapColor ? getDropCapColorClass(content.dropCapColor) : ''}
                `}
                  dangerouslySetInnerHTML={{ __html: content.mainStory.content }}
                />
              </div>
            </article>
          </div>

          {/* Sidebar */}
          <div className={`space-y-8 ${sidebarBgProps.className || ''}`} style={sidebarBgProps.style}>
            {/* Marie's Picks */}
            {(content.showMariesPicks !== false) && content.mariesPicks && content.mariesPicks.products && content.mariesPicks.products.length > 0 && (
              <div className={`rounded-lg p-6 ${mariesPicksBgProps.className || 'bg-gradient-to-br from-glamlink-purple/5 to-glamlink-teal/5'}`} style={mariesPicksBgProps.style}>
                <h3 className="text-lg font-bold mb-4 text-center">
                  {content.mariesPicks.title || "MARIE'S PICKS"}
                </h3>
              <div className="space-y-3">
                {content.mariesPicks.products.map((product, index) => (
                  <div key={index}>
                    {product.link ? (
                      <MagazineLink
                        field={product.link}
                        className={`flex items-center gap-3 p-3 rounded-lg hover:shadow-md transition-shadow cursor-pointer ${mariesPicksBgProps.className ? '' : 'bg-white'}`}
                      >
                        <ProductCard product={product} />
                      </MagazineLink>
                    ) : (
                      <div className={`flex items-center gap-3 p-3 rounded-lg ${mariesPicksBgProps.className ? '' : 'bg-white'}`}>
                        <ProductCard product={product} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
              </div>
            )}

            {/* Numbered Tips */}
            {(content.showSideStories !== false) && content.sideStories && content.sideStories.length > 0 && (
              <div className={`rounded-lg p-6 ${numberedTipsBgProps.className || 'bg-gray-50'}`} style={numberedTipsBgProps.style}>
                <h3 className="text-lg font-bold mb-4">
                  {content.numberedTipsTitle 
                    ? content.numberedTipsTitle.replace('{count}', content.sideStories.length.toString())
                    : `${content.sideStories.length} THINGS YOU SHOULD NEVER DO AFTER A LASH APPOINTMENT`
                  }
                </h3>
                <div className="space-y-4">
                  {content.sideStories.map((story, index) => (
                    <div key={index} className="flex gap-3">
                      {content.displayNumbers !== false && (
                        <span className="text-3xl font-bold text-glamlink-purple flex-shrink-0">
                          {story.number || (index + 1)}
                        </span>
                      )}
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">{story.title}</h4>
                        <p className="text-sm text-gray-600">{story.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Photo Gallery */}
            {(content.showPhotoGallery !== false) && content.photoGallery && content.photoGallery.photos && content.photoGallery.photos.length > 0 && (
              <div className={`rounded-lg p-6 ${photoGalleryBgProps.className || ''}`} style={photoGalleryBgProps.style}>
                <h3 className="text-lg font-bold mb-4">
                  {content.photoGallery.title || 'PHOTO GALLERY'}
                </h3>
                <div className="space-y-3">
                  {content.photoGallery.photos.map((photo, index) => (
                    <div key={index} className="group relative">
                      <div className="relative aspect-square rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
                        <Image
                          src={getImageUrl(photo.image) || '/images/placeholder.png'}
                          alt={photo.title || `Photo ${index + 1}`}
                          fill
                          className={getImageObjectFit(photo.image) === 'cover' ? 'object-cover' : 'object-contain'}
                          style={{
                            objectPosition: getImageObjectPosition(photo.image)
                          }}
                        />
                        {/* Overlay with title and description on hover */}
                        {(photo.title || photo.description) && (
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                              {photo.title && (
                                <h4 className="font-semibold text-sm mb-1">{photo.title}</h4>
                              )}
                              {photo.description && (
                                <p className="text-xs opacity-90 line-clamp-2">{photo.description}</p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Social Follow */}
            {(content.showSocialLink !== false) && content.socialLink && (
              <div className={`rounded-lg p-6 ${socialFollowBgProps.className || 'bg-gray-50'}`} style={socialFollowBgProps.style}>
                <h3 className="text-2xl font-bold mb-1 text-gray-900 text-left">
                  {content.socialLink.followText || 'Follow Marie'} on {content.socialLink.platform}
                </h3>
                {content.socialLink.handle && (
                  <p className="text-sm text-gray-700 mb-4 text-left">
                    @{content.socialLink.handle}
                  </p>
                )}
                {content.socialLink.qrCode ? (() => {
                  // Check if qrCode is a URL that should be converted to QR code
                  const isUrl = content.socialLink.qrCode.startsWith('http://') || 
                               content.socialLink.qrCode.startsWith('https://');
                  
                  // Generate QR code from URL or use existing image path
                  const qrCodeSrc = isUrl 
                    ? `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(content.socialLink.qrCode)}&size=120x120`
                    : content.socialLink.qrCode;
                  
                  return (
                    <div className="flex justify-center">
                      <div className="bg-white rounded-lg p-3 inline-block border border-gray-200">
                        <Image
                          src={qrCodeSrc}
                          alt="QR Code"
                          width={120}
                          height={120}
                          className="rounded"
                          unoptimized={isUrl} // Skip Next.js optimization for external QR API
                        />
                      </div>
                    </div>
                  );
                })() : (
                  <div className="bg-white rounded-lg p-8 text-center border-2 border-dashed border-gray-300">
                    <p className="text-sm text-gray-500 italic">
                      QR Code placeholder
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Product Card Component
function ProductCard({ product }: { product: { name: string; category: string; image: any } }) {
  return (
    <>
      <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
        <Image
          src={getImageUrl(product.image) || '/images/placeholder.png'}
          alt={product.name}
          fill
          className={getImageObjectFit(product.image) === 'cover' ? 'object-cover' : 'object-contain'}
          style={{
            objectPosition: getImageObjectPosition(product.image)
          }}
        />
      </div>
      <div className="flex-1">
        <h4 className="font-semibold text-sm text-gray-900">{product.name}</h4>
        <p className="text-xs text-gray-600">{product.category}</p>
      </div>
    </>
  );
}