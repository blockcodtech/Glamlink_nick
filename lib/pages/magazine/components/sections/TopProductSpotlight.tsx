'use client';

import Image from 'next/image';
import Link from 'next/link';
import MagazineLink from '../shared/MagazineLink';
import { TopProductSpotlightContent } from '../../types';
import { 
  mergeUniversalStyleSettings, 
  getUniversalLayoutPreset,
  getAlignmentClass 
} from '../../config/universalStyles';
import { getImageUrl, getImageObjectFit, getImageObjectPosition } from '../../utils/imageCropUtils';

interface TopProductSpotlightProps {
  content: TopProductSpotlightContent;
  title?: string;
  subtitle?: string;
  backgroundColor?: string | { main?: string; productInfo?: string; features?: string; reviews?: string; similarProducts?: string; similarProductCards?: string; };
}

export default function TopProductSpotlight({ content, title, subtitle, backgroundColor }: TopProductSpotlightProps) {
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
  const productInfoBgProps = getBackgroundProps(backgrounds?.productInfo);
  const featuresBgProps = getBackgroundProps(backgrounds?.features);
  const reviewsBgProps = getBackgroundProps(backgrounds?.reviews);
  const similarProductsBgProps = getBackgroundProps(backgrounds?.similarProducts);
  const similarProductCardsBgProps = getBackgroundProps(backgrounds?.similarProductCards);
  return (
    <div className={`py-12 px-8 ${mainBgProps.className || 'bg-gradient-to-br from-glamlink-gold/5 to-white'}`} style={mainBgProps.style}>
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

        <div className={`rounded-2xl shadow-xl overflow-hidden ${productInfoBgProps.className || 'bg-white'}`} style={productInfoBgProps.style}>
          {/* Product Image - Full Width */}
          <div className="relative aspect-[16/9]">
            <Image
              src={getImageUrl(content.productImage)}
              alt={content.productName}
              fill
              className={getImageObjectFit(content.productImage) === 'cover' ? 'object-cover' : 'object-contain'}
              style={{
                objectPosition: getImageObjectPosition(content.productImage)
              }}
            />
            {content.isBestseller && (
              <div className="absolute top-4 left-4 px-3 py-1 bg-glamlink-gold text-gray-900 rounded-full text-sm font-bold">
                ⭐ BESTSELLER
              </div>
            )}
            {content.discount && (
              <div className="absolute top-4 right-4 px-3 py-1 bg-red-500 text-white rounded-full text-sm font-bold">
                {content.discount}% OFF
              </div>
            )}
          </div>

          {/* Product Details - Full Width */}
          <div className="p-8 lg:p-12">
              <div className="mb-6">
                <h3 className={`text-3xl font-bold mb-2 ${styles.titleColor || 'text-gray-900'}`}>{content.productName}</h3>
                <p className="text-lg text-gray-600 mb-4">{content.brandName}</p>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-glamlink-teal">
                    ${content.price}
                  </span>
                  {content.originalPrice && (
                    <span className="text-xl text-gray-400 line-through">
                      ${content.originalPrice}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-gray-700 mb-6">{content.description}</p>

              {/* Key Features */}
              {content.keyFeatures && (
                <div className={`mb-6 ${featuresBgProps.className || ''}`} style={featuresBgProps.style}>
                  <h4 className="font-bold mb-3">Why We Love It:</h4>
                  <ul className="space-y-2">
                    {content.keyFeatures.map((feature, index) => (
                      <li key={`feature-${index}-${feature.substring(0, 10)}`} className="flex items-start">
                        <span className="text-glamlink-gold mr-2">★</span>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Ingredients/Materials */}
              {content.ingredients && (
                <div className="mb-6">
                  <h4 className="font-bold mb-3">Key Ingredients:</h4>
                  <div className="flex flex-wrap gap-2">
                    {content.ingredients.map((ingredient, index) => (
                      <span
                        key={`ingredient-${index}-${ingredient.substring(0, 10)}`}
                        className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                      >
                        {ingredient}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Pro Recommendation */}
              {content.proRecommendation && (
                <div className={`mb-6 p-4 rounded-lg ${productInfoBgProps.className || 'bg-glamlink-teal/5'}`} style={productInfoBgProps.style}>
                  <div className="flex items-start">
                    {content.proRecommendation.proImage && (
                      <div className="relative w-12 h-12 rounded-full overflow-hidden mr-3">
                        <Image
                          src={getImageUrl(content.proRecommendation.proImage)}
                          alt={content.proRecommendation.proName}
                          fill
                          className={getImageObjectFit(content.proRecommendation.proImage) === 'cover' ? 'object-cover' : 'object-contain'}
                          style={{
                            objectPosition: getImageObjectPosition(content.proRecommendation.proImage)
                          }}
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="font-medium mb-1">
                        {content.proRecommendation.proName}
                      </div>
                      <p className="text-sm text-gray-600 italic">
                        "{content.proRecommendation.quote}"
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Customer Reviews Summary */}
              {content.reviewHighlights && (
                <div className={`mb-6 ${reviewsBgProps.className || ''}`} style={reviewsBgProps.style}>
                  <h4 className="font-bold mb-3">What Customers Say:</h4>
                  <div className="space-y-2">
                    {content.reviewHighlights.map((review, index) => (
                      <div key={`review-${index}-${review.substring(0, 10)}`} className="flex items-start">
                        <span className="text-yellow-500 mr-2">⭐</span>
                        <span className="text-sm text-gray-700 italic">"{review}"</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stats */}
              {(content.unitsSold || content.rating) && (
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {content.unitsSold && (
                    <div className={`text-center p-3 rounded-lg ${productInfoBgProps.className || 'bg-gray-50'}`} style={productInfoBgProps.style}>
                      <div className="text-2xl font-bold text-glamlink-teal">
                        {content.unitsSold}+
                      </div>
                      <div className="text-sm text-gray-600">Units Sold</div>
                    </div>
                  )}
                  {content.rating && (
                    <div className={`text-center p-3 rounded-lg ${productInfoBgProps.className || 'bg-gray-50'}`} style={productInfoBgProps.style}>
                      <div className="text-2xl font-bold text-glamlink-gold">
                        {content.rating} ⭐
                      </div>
                      <div className="text-sm text-gray-600">
                        Rating ({content.reviewCount} reviews)
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* CTA */}
              <div className="flex gap-4">
                {content.shopLink && (
                  <Link
                    href={content.shopLink}
                    className="flex-1 text-center px-6 py-3 bg-glamlink-teal text-white rounded-lg hover:bg-glamlink-purple transition-colors font-medium"
                  >
                    Shop Now
                  </Link>
                )}
                {content.qrCode && (
                  <div className="w-24 h-24 bg-white rounded-lg p-2 border">
                    <Image
                      src={getImageUrl(content.qrCode)}
                      alt="QR Code"
                      width={80}
                      height={80}
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
              </div>
          </div>
        </div>

        {/* Similar Products */}
        {content.similarProducts && content.similarProducts.length > 0 && (
          <div className={`mt-12 ${similarProductsBgProps.className || ''}`} style={similarProductsBgProps.style}>
            <h3 className="text-2xl font-bold mb-6">You Might Also Like</h3>
            <div className="grid md:grid-cols-3 gap-6">
              {content.similarProducts.map((product, index) => (
                <MagazineLink
                  key={product.id || `similar-product-${index}-${product.name?.substring(0, 10)}`}
                  field={product.link}
                  className="group"
                >
                  <div className={`rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-shadow ${similarProductCardsBgProps.className || 'bg-white'}`} style={similarProductCardsBgProps.style}>
                    <div className="relative aspect-square">
                      <Image
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        fill
                        className={`${getImageObjectFit(product.image) === 'cover' ? 'object-cover' : 'object-contain'} group-hover:scale-105 transition-transform`}
                        style={{
                          objectPosition: getImageObjectPosition(product.image)
                        }}
                      />
                    </div>
                    <div className="p-4">
                      <h4 className="font-semibold text-gray-900 group-hover:text-glamlink-teal transition-colors">
                        {product.name}
                      </h4>
                      <p className="text-lg font-bold text-gray-900 mt-2">
                        ${product.price}
                      </p>
                    </div>
                  </div>
                </MagazineLink>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}