'use client';

import Image from 'next/image';
import { formatMagazineDate } from '../../utils/dateUtils';
import MagazineLink from '../shared/MagazineLink';
import { 
  mergeUniversalStyleSettings, 
  getUniversalLayoutPreset,
  getAlignmentClass 
} from '../../config/universalStyles';
import { getImageUrl, getImageObjectFit, getImageObjectPosition } from '../../utils/imageCropUtils';
import { MagazineClosingContent } from '../../types';

interface MagazineClosingProps {
  content: MagazineClosingContent;
  title?: string;
  subtitle?: string;
  backgroundColor?: string | { main?: string; whatsNext?: string; nextIssue?: string; upcomingHighlights?: string; spotlightReel?: string; joinMovement?: string; };
}

export default function MagazineClosing({ content, title, subtitle, backgroundColor }: MagazineClosingProps) {
  // Get merged style settings
  const styles = mergeUniversalStyleSettings(
    content,
    getUniversalLayoutPreset(content.headerLayout)
  );
  
  // Default all sections to show if not specified
  const showWhatsNext = content.showWhatsNext !== false;
  const showSpotlightReel = content.showSpotlightReel !== false;
  const showJoinMovement = content.showJoinMovement !== false;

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
  const whatsNextBgProps = getBackgroundProps(backgrounds?.whatsNext);
  const nextIssueBgProps = getBackgroundProps(backgrounds?.nextIssue);
  const upcomingHighlightsBgProps = getBackgroundProps(backgrounds?.upcomingHighlights);
  const spotlightReelBgProps = getBackgroundProps(backgrounds?.spotlightReel);
  const joinMovementBgProps = getBackgroundProps(backgrounds?.joinMovement);
  
  return (
    <div className={`space-y-0 ${mainBgProps?.className || ''}`} {...(mainBgProps?.style && { style: mainBgProps.style })}>
      {/* Header with dynamic styling */}
      {(title || subtitle) && (
        <div className="py-12 px-8">
          <div className="max-w-6xl mx-auto">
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
        </div>
      )}
      
      {/* What's Next Section */}
      {showWhatsNext && (content.nextIssueTitle || content.upcomingHighlights?.length) && (
        <div className={`py-16 px-8 ${whatsNextBgProps.className || 'bg-gradient-to-b from-white to-gray-50'}`} style={whatsNextBgProps.style}>
          <div className="max-w-6xl mx-auto">
            {/* Next Issue Preview */}
            {content.nextIssueTitle && (
              <div className={`mb-12 flex flex-col md:flex-row items-center gap-8 rounded-2xl shadow-lg p-8 ${nextIssueBgProps.className || 'bg-gray-50'}`} style={nextIssueBgProps.style}>
                {content.nextIssueCover && (
                  <div className="relative w-full md:w-1/3 aspect-[3/4] rounded-lg overflow-hidden">
                    <Image
                      src={getImageUrl(content.nextIssueCover) || '/images/placeholder.png'}
                      alt={content.nextIssueTitle}
                      fill
                      className={getImageObjectFit(content.nextIssueCover) === 'cover' ? 'object-cover' : 'object-contain'}
                      style={{
                        objectPosition: getImageObjectPosition(content.nextIssueCover)
                      }}
                    />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-2xl font-bold mb-2">{content.nextIssueTitle}</h3>
                  {content.nextIssueDate && (
                    <p className="text-gray-600 mb-4">Coming {formatMagazineDate(content.nextIssueDate)}</p>
                  )}
                  {content.nextIssueDescription ? (
                    <div 
                      className="text-lg text-gray-700"
                      dangerouslySetInnerHTML={{ __html: content.nextIssueDescription }}
                    />
                  ) : (
                    <p className="text-lg text-gray-700">Don't miss our next issue featuring exclusive interviews, trending treatments, and the hottest beauty products.</p>
                  )}
                </div>
              </div>
            )}
            
            {/* Upcoming Highlights Grid */}
            {content.upcomingHighlights && content.upcomingHighlights.length > 0 && (
              <div className="mb-12">
                <h3 className="text-2xl font-bold mb-6 text-center">{content.upcomingHighlightsTitle || 'Coming Soon'}</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {content.upcomingHighlights.map((highlight, index) => (
                    <div key={index} className={`rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow ${upcomingHighlightsBgProps.className || 'bg-gray-50'}`} style={upcomingHighlightsBgProps.style}>
                      {highlight.image && (
                        <div className="relative h-48">
                          <Image
                            src={getImageUrl(highlight.image) || '/images/placeholder.png'}
                            alt={highlight.title}
                            fill
                            className={getImageObjectFit(highlight.image) === 'cover' ? 'object-cover' : 'object-contain'}
                            style={{
                              objectPosition: getImageObjectPosition(highlight.image)
                            }}
                          />
                        </div>
                      )}
                      <div className="p-4">
                        <h4 className="font-bold mb-2">{highlight.title}</h4>
                        {highlight.description && (
                          <p className="text-sm text-gray-600">{highlight.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Spotlight Reel Section */}
      {showSpotlightReel && content.spotlights && content.spotlights.length > 0 && (
        <div className={`py-16 px-8 ${spotlightReelBgProps.className || ''}`} style={spotlightReelBgProps.style}>
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
              {content.reelTitle || 'Rising Pros to Watch'}
            </h2>
            <p className="text-center text-gray-600 mb-12 text-lg">
              {content.reelSubTitle || 'Discover the next generation of beauty professionals'}
            </p>
            
            {/* Spotlight Grid */}
            <div className={`grid grid-cols-1 ${content.gridLayout === '3x2' ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-6 mb-12`}>
              {content.spotlights.map((spotlight, index) => (
                <div key={index} className="group cursor-pointer">
                  {spotlight.link ? (
                    <MagazineLink field={spotlight.link} className="block w-full h-full">
                      <SpotlightCard spotlight={spotlight} />
                    </MagazineLink>
                  ) : (
                    <SpotlightCard spotlight={spotlight} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {/* Join Movement Section */}
      {showJoinMovement && (() => {
        const useOverlay = content.useOverlayStyle !== false; // Default to true
        const textColor = useOverlay ? 'text-white' : 'text-gray-900';
        const goldColor = useOverlay ? 'text-glamlink-gold' : 'text-glamlink-gold';
        
        return (
          <div 
            className={`relative min-h-screen flex items-center justify-center py-16 px-8 ${joinMovementBgProps.className || ''}`}
            style={joinMovementBgProps.style || (content.backgroundImage ? {
              backgroundImage: `url(${content.backgroundImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            } : {
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            })}
          >
            {/* Overlay for better text readability - only show if useOverlay is true */}
            {useOverlay && <div className="absolute inset-0 bg-black/40" />}
            
            <div className={`relative max-w-4xl mx-auto text-center ${textColor}`}>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
              {content.heroHeadline || 'Be Seen. Be Booked. Be Glam.'}
            </h1>
            
            {content.subheadline && (
              <p className="text-xl md:text-2xl mb-12 opacity-90">
                {content.subheadline}
              </p>
            )}
            
            {/* Bullets */}
            {content.bullets && content.bullets.length > 0 && (
              <div className="mb-12 max-w-2xl mx-auto">
                <h3 className="text-2xl font-bold mb-6">How to Get Featured</h3>
                <div className="space-y-4">
                  {content.bullets.map((bullet, index) => (
                    <div key={index} className="flex items-start text-left">
                      <span className={`text-2xl mr-4 ${goldColor}`}>
                        {index + 1}.
                      </span>
                      <p className="text-lg">{bullet}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* CTA Section with special styling */}
            <div className={useOverlay ? "bg-gray-50/10 backdrop-blur-md rounded-2xl p-8" : "bg-gray-50 rounded-2xl p-8"}>
              <CallToAction content={content} darkMode={useOverlay} bgProps={joinMovementBgProps} />
            </div>
          </div>
        </div>
        );
      })()}
      
      {/* Common CTA at the end if not already shown in Join Movement */}
      {!showJoinMovement && (content.ctaHeadline || content.ctaQrCode || content.ctaLink) && (
        <div className="bg-gray-50 py-16 px-8">
          <div className="max-w-4xl mx-auto">
            <CallToAction content={content} bgProps={{}} />
          </div>
        </div>
      )}
    </div>
  );
}

// Spotlight Card Component
function SpotlightCard({ spotlight }: { spotlight: any }) {
  return (
    <div className="relative overflow-hidden rounded-lg shadow-lg group-hover:shadow-xl transition-all">
      <div className="relative aspect-square">
        <Image
          src={getImageUrl(spotlight.image) || '/images/placeholder.png'}
          alt={spotlight.name}
          fill
          className={`${getImageObjectFit(spotlight.image) === 'cover' ? 'object-cover' : 'object-contain'} group-hover:scale-105 transition-transform duration-300`}
          style={{
            objectPosition: getImageObjectPosition(spotlight.image)
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <h4 className="font-bold text-lg">{spotlight.name}</h4>
          {spotlight.caption && (
            <p className="text-sm opacity-90">{spotlight.caption}</p>
          )}
        </div>
      </div>
    </div>
  );
}

// Call to Action Component
function CallToAction({ content, darkMode = false, bgProps = {} }: { content: MagazineClosingContent; darkMode?: boolean; bgProps?: any }) {
  const textColor = darkMode ? 'text-white' : 'text-gray-900';
  const bgColor = darkMode ? 'bg-white' : 'bg-glamlink-teal';
  const buttonTextColor = darkMode ? 'text-gray-900' : 'text-white';
  
  return (
    <div className={`text-center py-8 ${textColor}`}>
      {content.ctaHeadline && (
        <h3 className="text-2xl md:text-3xl font-bold mb-6">
          {content.ctaHeadline}
        </h3>
      )}
      
      <div className="flex flex-col md:flex-row items-center justify-center gap-8">
        {content.ctaQrCode && (() => {
          // Check if ctaQrCode is a URL that should be converted to QR code
          const isUrl = content.ctaQrCode.startsWith('http://') || 
                       content.ctaQrCode.startsWith('https://');
          
          // Generate QR code from URL or use existing image path
          const qrCodeSrc = isUrl 
            ? `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(content.ctaQrCode)}&size=200x200`
            : content.ctaQrCode;
          
          return (
            <div className={`p-4 rounded-lg shadow-lg ${bgProps?.className || 'bg-gray-50'}`}>
              <div className="relative w-48 h-48">
                <Image
                  src={qrCodeSrc}
                  alt="Scan to join Glamlink"
                  fill
                  className="object-contain"
                  unoptimized={isUrl} // Skip Next.js optimization for external QR API
                />
              </div>
            </div>
          );
        })()}
        
        <div className="flex flex-col items-center gap-4">
          {content.ctaLink && (
            <MagazineLink
              field={content.ctaLink}
              className={`px-8 py-4 ${bgColor} ${buttonTextColor} rounded-full text-lg font-bold hover:opacity-90 transition-opacity shadow-lg`}
            >
              {content.ctaButtonText || 'Join Glamlink'}
            </MagazineLink>
          )}
          {content.ctaTagline && (
            <p className={`text-sm ${darkMode ? 'opacity-90' : 'text-gray-600'}`}>
              {content.ctaTagline}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}