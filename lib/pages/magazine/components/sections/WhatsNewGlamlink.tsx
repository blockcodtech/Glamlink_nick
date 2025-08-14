'use client';

import Image from 'next/image';
import MagazineLink from '../shared/MagazineLink';
import { WhatsNewGlamlinkContent } from '../../types';
import { 
  mergeUniversalStyleSettings, 
  getUniversalLayoutPreset,
  getAlignmentClass 
} from '../../config/universalStyles';
import { formatMagazineDate } from '../../utils/dateUtils';

interface WhatsNewGlamlinkProps {
  content: WhatsNewGlamlinkContent;
  title?: string;
  subtitle?: string;
  backgroundColor?: string | { main?: string; features?: string; sneakPeeks?: string; tips?: string; usageBoosts?: string; };
}

export default function WhatsNewGlamlink({ content, title, subtitle, backgroundColor }: WhatsNewGlamlinkProps) {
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
  
  return (
    <div className={`py-12 px-8 ${mainBgProps.className || ''}`} style={mainBgProps.style}>
      <div className="max-w-6xl mx-auto">
        {/* Header with dynamic styling */}
        {(title || subtitle) && (
          <div className="mb-8">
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

        {/* Feature Releases */}
        {content.features && content.features.length > 0 && (
          <div className="mb-16">
            <h3 className={`
              ${styles.subtitleFontSize || 'text-2xl'} 
              ${styles.subtitleFontFamily || 'font-sans'}
              font-bold mb-8 flex items-center
              ${styles.subtitleColor || 'text-gray-900'}
            `}>
              <span className="text-3xl mr-3">🚀</span>
              New Features
            </h3>
            <div className="grid md:grid-cols-2 gap-8">
              {content.features.map((feature, index) => {
                const featureBgProps = getBackgroundProps(backgrounds?.features);
                return (
                  <div
                    key={index}
                    className={`rounded-xl p-6 shadow-sm hover:shadow-lg transition-shadow ${featureBgProps.className || 'bg-white'}`}
                    style={featureBgProps.style}
                  >
                    {feature.icon && feature.icon.trim() && (
                      <div className="text-4xl mb-4">{feature.icon}</div>
                    )}
                    <h4 className="text-xl font-bold mb-2">{feature.title}</h4>
                    <p className="text-gray-600 mb-4">{feature.description}</p>
                    {feature.availability && (
                      <span className="inline-block px-3 py-1 bg-glamlink-teal/10 text-glamlink-teal rounded-full text-sm">
                        {feature.availability}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Sneak Peeks */}
        {content.sneakPeeks && content.sneakPeeks.length > 0 && (
          <div className="mb-16">
            <h3 className={`
              ${styles.subtitleFontSize || 'text-2xl'} 
              ${styles.subtitleFontFamily || 'font-sans'}
              font-bold mb-8 flex items-center
              ${styles.subtitleColor || 'text-gray-900'}
            `}>
              <span className="text-3xl mr-3">👀</span>
              Coming Soon
            </h3>
            <div className="space-y-6">
              {content.sneakPeeks.map((peek, index) => {
                const sneakBgProps = getBackgroundProps(backgrounds?.sneakPeeks);
                return (
                  <div
                    key={index}
                    className={`backdrop-blur rounded-lg p-6 border-l-4 border-glamlink-purple ${sneakBgProps.className || 'bg-white/80'}`}
                    style={sneakBgProps.style}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-bold mb-2">{peek.title}</h4>
                        <p className="text-gray-600">{peek.teaser}</p>
                      </div>
                      {peek.releaseDate && (
                        <span className="ml-4 text-sm text-gray-500 whitespace-nowrap">
                          {formatMagazineDate(peek.releaseDate)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Platform Tips */}
        {content.tips && content.tips.length > 0 && (
          <div className="mb-16">
            <h3 className={`
              ${styles.subtitleFontSize || 'text-2xl'} 
              ${styles.subtitleFontFamily || 'font-sans'}
              font-bold mb-8 flex items-center
              ${styles.subtitleColor || 'text-gray-900'}
            `}>
              <span className="text-3xl mr-3">💡</span>
              Pro Tips
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              {content.tips.map((tip, index) => {
                const tipBgProps = getBackgroundProps(backgrounds?.tips);
                return (
                  <div
                    key={index}
                    className={`rounded-lg p-6 ${tipBgProps.className || 'bg-gray-50'}`}
                    style={tipBgProps.style}
                  >
                    <div className="text-2xl mb-3">💫</div>
                    <h4 className="font-bold mb-2">{tip.title}</h4>
                    <p className="text-sm text-gray-600">{tip.description}</p>
                    {tip.link && (
                      <MagazineLink
                        field={tip.link}
                        className="inline-block mt-3 text-glamlink-teal hover:text-glamlink-purple transition-colors text-sm font-medium"
                      >
                        Learn more →
                      </MagazineLink>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Usage Boosts */}
        {content.usageBoosts && content.usageBoosts.length > 0 && (
          <div>
            <h3 className={`
              ${styles.subtitleFontSize || 'text-2xl'} 
              ${styles.subtitleFontFamily || 'font-sans'}
              font-bold mb-8 flex items-center
              ${styles.subtitleColor || 'text-gray-900'}
            `}>
              <span className="text-3xl mr-3">📈</span>
              Boost Your Success
            </h3>
            <div className={`rounded-xl p-8 shadow-sm ${getBackgroundProps(backgrounds?.usageBoosts).className || 'bg-white'}`} style={getBackgroundProps(backgrounds?.usageBoosts).style}>
              <div className="space-y-4">
                {content.usageBoosts.map((boost, index) => (
                  <div
                    key={index}
                    className="flex items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-full bg-glamlink-gold/20 flex items-center justify-center mr-4">
                      <span className="text-xl font-bold text-glamlink-gold">
                        {index + 1}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold">{boost.title}</h4>
                      <p className="text-sm text-gray-600">{boost.impact}</p>
                    </div>
                    {boost.metric && (
                      <div className="ml-4 text-right">
                        <div className="text-2xl font-bold text-glamlink-teal">
                          {boost.metric}
                        </div>
                        <div className="text-xs text-gray-500">increase</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CTA */}
        {content.ctaButtonText && content.ctaButtonLink && (
          <div className="mt-12 text-center">
            <MagazineLink
              field={content.ctaButtonLink}
              className="inline-block px-8 py-3 bg-glamlink-teal text-white rounded-lg hover:bg-glamlink-purple transition-colors font-medium"
            >
              {content.ctaButtonText}
            </MagazineLink>
          </div>
        )}
      </div>
    </div>
  );
}