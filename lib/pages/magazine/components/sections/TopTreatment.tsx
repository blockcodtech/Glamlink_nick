'use client';

import { useState } from 'react';
import Image from 'next/image';
import { TopTreatmentContent } from '../../types';
import MagazineLink from '../shared/MagazineLink';
import { 
  mergeUniversalStyleSettings, 
  getUniversalLayoutPreset,
  getAlignmentClass 
} from '../../config/universalStyles';
import { getImageUrl, getImageObjectFit, getImageObjectPosition } from '../../utils/imageCropUtils';

interface TopTreatmentProps {
  content: TopTreatmentContent;
  title?: string;
  subtitle?: string;
  backgroundColor?: string | { main?: string; details?: string; benefits?: string; stats?: string; proInsights?: string; goodToKnow?: string; };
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

export default function TopTreatment({ content, title, subtitle, backgroundColor }: TopTreatmentProps) {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  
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
  const detailsBgProps = getBackgroundProps(backgrounds?.details);
  const benefitsBgProps = getBackgroundProps(backgrounds?.benefits);
  const statsBgProps = getBackgroundProps(backgrounds?.stats);
  const proInsightsBgProps = getBackgroundProps(backgrounds?.proInsights);
  const goodToKnowBgProps = getBackgroundProps(backgrounds?.goodToKnow);
  
  // Check if video is configured
  const videoType = content.heroVideoSettings?.videoType || content.heroVideoType;
  const hasVideo = videoType && videoType !== 'none' &&
                   (videoType === 'youtube' 
                     ? (content.heroVideoSettings?.videoUrl || content.heroVideoUrl)
                     : (content.heroVideoSettings?.video || content.heroVideo));
  
  const handlePlayClick = () => {
    setIsVideoLoading(true);
    setIsVideoPlaying(true);
    // Loading will be set to false when video starts playing
  };
  return (
    <div className={`py-12 px-8 ${mainBgProps.className || ''}`} style={mainBgProps.style}>
      <div className="max-w-6xl mx-auto">
        {/* Header with dynamic styling */}
        {(title || subtitle) && (
          <div>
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
        
        {/* Treatment name badge */}
        {content.treatmentName && (
          <div className={`mb-8 ${
            content.treatmentNameTypography?.alignment === 'justify' ? 'text-justify' : 
            content.treatmentNameTypography?.alignment === 'center' ? 'text-center' :
            content.treatmentNameTypography?.alignment === 'right' ? 'text-right' : 
            content.treatmentNameTypography?.alignment === 'left' ? 'text-left' : 'text-center'
          }`}>
            <div className="inline-block px-4 py-2 bg-glamlink-gold/20 rounded-full">
              <span className={`
                ${content.treatmentNameTypography?.fontSize || 'text-lg'} 
                ${content.treatmentNameTypography?.fontFamily || 'font-sans'}
                ${content.treatmentNameTypography?.fontWeight || 'font-bold'}
                ${content.treatmentNameTypography?.fontStyle || ''}
                ${content.treatmentNameTypography?.color || 'text-glamlink-gold'}
              `}>
                {content.treatmentName}
              </span>
            </div>
          </div>
        )}

        {/* Treatment Media - Fixed Aspect Ratio Container */}
        {content.heroImage && (
          <div className="mb-8">
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden shadow-xl bg-black">
              {/* Always render image as base layer */}
              <Image
                src={getImageUrl(content.heroImage) || '/images/placeholder.png'}
                alt={content.treatmentName}
                fill
                className={`${getImageObjectFit(content.heroImage) === 'cover' ? 'object-cover' : 'object-contain'} transition-opacity duration-300 ${
                  isVideoPlaying && hasVideo ? 'opacity-0' : 'opacity-100'
                }`}
                style={{
                  objectPosition: getImageObjectPosition(content.heroImage)
                }}
              />
              
              {/* Video layer - renders on top when playing */}
              {hasVideo && isVideoPlaying && (
                <div className="absolute inset-0 z-10">
                  {videoType === 'youtube' ? (
                    <iframe
                      src={getYouTubeEmbedUrl(content.heroVideoSettings?.videoUrl || content.heroVideoUrl || '')}
                      className="absolute top-0 left-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      onLoad={() => setIsVideoLoading(false)}
                    />
                  ) : (
                    <video 
                      src={content.heroVideoSettings?.video || content.heroVideo}
                      controls
                      autoPlay
                      className="absolute inset-0 w-full h-full object-contain"
                      onLoadedData={() => setIsVideoLoading(false)}
                      onPlay={() => setIsVideoLoading(false)}
                    >
                      Your browser does not support the video tag.
                    </video>
                  )}
                </div>
              )}
              
              {/* Preload video element (hidden) */}
              {hasVideo && !isVideoPlaying && videoType === 'file' && (
                <video 
                  src={content.heroVideoSettings?.video || content.heroVideo}
                  preload="metadata"
                  className="hidden"
                  aria-hidden="true"
                />
              )}
              
              {/* Loading spinner */}
              {isVideoLoading && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50">
                  <div className="bg-white rounded-full p-4">
                    <svg className="animate-spin h-8 w-8 text-glamlink-teal" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                </div>
              )}
              
              {/* Play button overlay - shows when video exists and not playing */}
              {hasVideo && !isVideoPlaying && (
                <button
                  onClick={handlePlayClick}
                  className="absolute inset-0 z-5 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors group"
                  aria-label="Play video"
                >
                  <div className="bg-white/90 group-hover:bg-white rounded-full p-6 shadow-2xl transform group-hover:scale-110 transition-transform">
                    <svg className="w-12 h-12 text-glamlink-teal" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </button>
              )}
              
              {/* Close button - shows when video is playing */}
              {isVideoPlaying && (
                <button
                  onClick={() => {
                    setIsVideoPlaying(false);
                    setIsVideoLoading(false);
                  }}
                  className="absolute top-4 right-4 z-30 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
                  aria-label="Close video"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
              
              {/* Before/After overlay - always visible */}
              {content.beforeAfter && !isVideoPlaying && (
                <div className="absolute bottom-4 right-4 z-15 bg-white rounded-lg shadow-lg p-2">
                  <div className="flex gap-2">
                    <div className="relative w-32 h-32">
                      <Image
                        src={getImageUrl(content.beforeAfter.before) || '/images/placeholder.png'}
                        alt="Before"
                        fill
                        className={`${getImageObjectFit(content.beforeAfter.before) === 'cover' ? 'object-cover' : 'object-contain'} rounded`}
                        style={{
                          objectPosition: getImageObjectPosition(content.beforeAfter.before)
                        }}
                      />
                      <span className="absolute bottom-1 left-1 text-xs bg-black/70 text-white px-2 py-1 rounded">
                        Before
                      </span>
                    </div>
                    <div className="relative w-32 h-32">
                      <Image
                        src={getImageUrl(content.beforeAfter.after) || '/images/placeholder.png'}
                        alt="After"
                        fill
                        className={`${getImageObjectFit(content.beforeAfter.after) === 'cover' ? 'object-cover' : 'object-contain'} rounded`}
                        style={{
                          objectPosition: getImageObjectPosition(content.beforeAfter.after)
                        }}
                      />
                      <span className="absolute bottom-1 left-1 text-xs bg-black/70 text-white px-2 py-1 rounded">
                        After
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Treatment Details - Full Width */}
        <div className={`space-y-8 ${detailsBgProps.className || ''}`} style={detailsBgProps.style}>
          <div>
            <h3 className={`
              ${styles.subtitleFontSize || 'text-2xl'} 
              ${styles.subtitleFontFamily || 'font-sans'}
              font-bold mb-4
              ${styles.subtitleColor || 'text-gray-900'}
            `}>A Closer Look</h3>
            <div 
              className="rich-content max-w-none text-gray-700 mb-6"
              dangerouslySetInnerHTML={{ __html: content.aCloserLook }}
            />

            {/* Key Benefits */}
            {content.benefits && (
              <div className={`mb-6 ${benefitsBgProps.className || ''}`} style={benefitsBgProps.style}>
                <h4 className={`font-bold mb-3 ${styles.bodyColor || 'text-gray-900'}`}>Key Benefits:</h4>
                <ul className="space-y-2">
                  {content.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-glamlink-teal mr-2">✓</span>
                      <span className="text-gray-700">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Treatment Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {content.duration && (
                <div className={`text-center p-3 rounded-lg ${statsBgProps.className || 'bg-gray-50'}`} style={statsBgProps.style}>
                  <div className="text-2xl mb-1">⏱️</div>
                  <div className="text-sm text-gray-600">Duration</div>
                  <div className="font-bold">{content.duration}</div>
                </div>
              )}
              {content.frequency && (
                <div className={`text-center p-3 rounded-lg ${statsBgProps.className || 'bg-gray-50'}`} style={statsBgProps.style}>
                  <div className="text-2xl mb-1">📅</div>
                  <div className="text-sm text-gray-600">Frequency</div>
                  <div className="font-bold">{content.frequency}</div>
                </div>
              )}
              {content.priceRange && (
                <div className={`text-center p-3 rounded-lg ${statsBgProps.className || 'bg-gray-50'}`} style={statsBgProps.style}>
                  <div className="text-2xl mb-1">💰</div>
                  <div className="text-sm text-gray-600">Price Range</div>
                  <div className="font-bold">{content.priceRange}</div>
                </div>
              )}
            </div>


            {/* Pro Insights */}
            {content.proInsights && content.proInsights.length > 0 && (
              <div className={`mb-6 ${proInsightsBgProps.className || ''}`} style={proInsightsBgProps.style}>
                <h4 className={`font-bold mb-3 ${styles.bodyColor || 'text-gray-900'}`}>Pro Insights:</h4>
                <div className="space-y-3">
                  {content.proInsights.map((insight, index) => (
                    <div key={index} className={`rounded-lg p-4 ${proInsightsBgProps.className || 'bg-gray-50'}`} style={proInsightsBgProps.style}>
                      <div className="flex items-start">
                        {insight.proImage && (
                          <div className="relative w-12 h-12 rounded-full overflow-hidden mr-3">
                            <Image
                              src={getImageUrl(insight.proImage) || '/images/placeholder.png'}
                              alt={insight.proName}
                              fill
                              className={getImageObjectFit(insight.proImage) === 'cover' ? 'object-cover' : 'object-contain'}
                              style={{
                                objectPosition: getImageObjectPosition(insight.proImage)
                              }}
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="font-medium mb-1">{insight.proName}</div>
                          <p className="text-sm text-gray-600 italic">"{insight.quote}"</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Results */}
            {content.results && (
              <div className="mb-6">
                <h4 className={`font-bold mb-3 ${styles.bodyColor || 'text-gray-900'}`}>Expected Results:</h4>
                <p className="text-gray-700">{content.results}</p>
              </div>
            )}

            {/* CTA */}
            {content.bookingLink && (
              <MagazineLink
                field={content.bookingLink}
                className="inline-block px-6 py-3 bg-glamlink-teal text-white rounded-lg hover:bg-glamlink-purple transition-colors font-medium"
              >
                Find Providers Offering This Treatment
              </MagazineLink>
            )}
          </div>
        </div>

        {/* Additional Info */}
        {content.additionalInfo && (
          <div className={`mt-12 p-6 rounded-xl ${goodToKnowBgProps.className || 'bg-gray-50'}`} style={goodToKnowBgProps.style}>
            <h4 className={`font-bold mb-3 ${styles.bodyColor || 'text-gray-900'}`}>Good to Know:</h4>
            <p className="text-gray-700">{content.additionalInfo}</p>
          </div>
        )}
      </div>
    </div>
  );
}