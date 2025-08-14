"use client";

import { useState } from "react";
import Image from "next/image";
import UserDownloadDialog from "@/lib/components/modals/UserDownloadDialog";
import CardWithIconAnimated from "@/lib/components/CardWithIconAnimated";

export default function ForClientsPage() {
  const [showDownloadDialog, setShowDownloadDialog] = useState(false);
  const features = [
    {
      title: "Discover Certified Professionals",
      description: "Explore top beauty professionals by their work, their expertise and reviews, near you",
      icon: "/icons/certified_professional_1_transparent.png",
      animation: "animate-scan-radar",
    },
    {
      title: "Before & After Gallery",
      description: "See real transformation results from treatments and products",
      icon: "/icons/before_after_5_transparent.png",
      animation: "animate-flip-reveal",
    },
    {
      title: "Expert Clips",
      description: "Your front row seat to expert beauty content, meet the pros, their skills and their results.",
      icon: "/icons/expert_clips_1_transparent.png",
      animation: "animate-play-pulse",
    },
    {
      title: "Expert Approved Beauty Products",
      description: "From results driven routines to in depth product insights, shop the tools and products trusted by professionals-right from their profiles.",
      icon: "/icons/expert_approved_4_transparent.png",
      animation: "animate-stamp-approve",
    },
    {
      title: "Booking Feature",
      description: "Request appointments in seconds and track them with ease",
      icon: "/icons/booking_3_transparent.png",
      animation: "animate-calendar-slide",
    },
    {
      title: "AI Beauty Companion",
      description: "Smarter recommendations, tailored to you, coming soon",
      icon: "/icons/ai_beauty_1_transparent.png",
      animation: "animate-ai-scan",
      isComingSoon: true,
    },
  ];

  const steps = [
    {
      number: "1",
      title: "Search Smart",
      description: "Find beauty/wellness professionals, treatments and trusted products near you",
    },
    {
      number: "2",
      title: "Beauty In Action",
      description: "Watch clips, explore before & afters and read reviews",
    },
    {
      number: "3",
      title: "Book/Shop",
      description: "Request appointments or shop pro-approved products",
    },
    {
      number: "4",
      title: "Glow & Share",
      description: "Get results you love, leave reviews and grow your beauty circle",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-gray-50 to-white pt-8">
        <div className="container-custom">
          <div className="flex flex-col items-center text-center space-y-8">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900">Redefining How The World Discovers Beauty</h1>
            <p className="text-lg md:text-xl text-gray-600 mb-8 leading-relaxed">
              The first beauty/wellness platform to connect you with trusted beauty professionals. Discover treatments tailored to your needs with geolocation and reviews. Plus, shop professional-grade products that actually work.
            </p>
            
            {/* Mobile and medium screens: Title above image */}
            <h2 className="block md:hidden text-3xl font-bold text-gray-900 text-center mb-4">
              Your All-In-One Beauty Platform
            </h2>
          </div>
        </div>
        
        {/* Full-width image container - visible on medium screens and up */}
        <div 
          className="hidden md:block w-full mt-12 relative h-[600px] bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/for-clients-background-desktop-final.png')" }}
        >
              {/* Desktop: Title inside image container */}
              <h2 className="absolute top-8 left-1/2 transform -translate-x-1/2 text-3xl font-bold z-10 text-center whitespace-nowrap">
                Your All-In-One Beauty Platform
              </h2>
              
              {/* Desktop: Overlay images grid - positioned on main image */}
              <div className="grid absolute top-32 left-1/2 transform -translate-x-1/2 grid-cols-3 gap-8 z-10 w-[90%] max-w-6xl">
                <div className="bg-white rounded-lg shadow-lg overflow-hidden border-[5px] border-black">
                  <Image src="/images/Phone Holding 1-min-cropped.png" alt="Beauty platform feature 1" width={400} height={400} className="w-full h-auto transition-transform duration-300 hover:scale-105" />
                </div>
                <div className="bg-white rounded-lg shadow-lg overflow-hidden border-[5px] border-black">
                  <Image src="/images/Phone Holding 2-min-cropped.png" alt="Beauty platform feature 2" width={400} height={400} className="w-full h-auto transition-transform duration-300 hover:scale-105" />
                </div>
                <div className="bg-white rounded-lg shadow-lg overflow-hidden border-[5px] border-black">
                  <Image src="/images/Phone Holding 3-min-cropped.png" alt="Beauty platform feature 3" width={400} height={400} className="w-full h-auto transition-transform duration-300 hover:scale-105" />
                </div>
              </div>
              
              {/* Button positioned on image - visible when background image is visible */}
              <button
                onClick={() => {
                  console.log("Download button clicked, setting dialog to true");
                  setShowDownloadDialog(true);
                }}
                className="absolute bottom-8 left-1/2 transform -translate-x-1/2 px-8 py-3 bg-glamlink-teal text-white text-base font-semibold rounded-full hover:bg-glamlink-teal-dark transition-colors"
              >
                Download Glamlink
              </button>
        </div>
        
        {/* Mobile: Overlay images below main image */}
        <div className="container-custom">
          <div className="grid md:hidden grid-cols-1 gap-8 mt-8">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden border-[5px] border-black">
              <Image src="/images/Phone Holding 1-min-cropped.png" alt="Beauty platform feature 1" width={400} height={400} className="w-full h-auto transition-transform duration-300 hover:scale-105" />
            </div>
            <div className="bg-white rounded-lg shadow-lg overflow-hidden border-[5px] border-black">
              <Image src="/images/Phone Holding 2-min-cropped.png" alt="Beauty platform feature 2" width={400} height={400} className="w-full h-auto transition-transform duration-300 hover:scale-105" />
            </div>
            <div className="bg-white rounded-lg shadow-lg overflow-hidden border-[5px] border-black">
              <Image src="/images/Phone Holding 3-min-cropped.png" alt="Beauty platform feature 3" width={400} height={400} className="w-full h-auto transition-transform duration-300 hover:scale-105" />
            </div>
          </div>
          
          {/* Button below image - visible on small screens only */}
          <div className="flex justify-center">
            <button
              onClick={() => {
                console.log("Download button clicked, setting dialog to true");
                setShowDownloadDialog(true);
              }}
              className="block md:hidden mt-8 px-8 py-3 bg-glamlink-teal text-white text-base font-semibold rounded-full hover:bg-glamlink-teal-dark transition-colors"
            >
              Download Glamlink
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container-custom">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-12">Your Link To Everything Beauty</h2>
            
            {/* Feature Cards Grid using CardWithIconAnimated */}
            <div className="grid lg:grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <CardWithIconAnimated
                  key={index}
                  title={feature.title}
                  description={feature.description}
                  icon={feature.icon}
                  animation={feature.animation}
                  isComingSoon={feature.isComingSoon}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">How Glamlink Works for You</h2>
            <div className="space-y-8">
              {steps.map((step, index) => (
                <div key={step.number} className="flex gap-6 items-start">
                  <div className="flex-shrink-0 w-12 h-12 bg-glamlink-teal text-white rounded-full flex items-center justify-center font-bold text-lg">{step.number}</div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{step.title}</h3>
                    <p className="text-gray-600">{step.description}</p>
                    {index < steps.length - 1 && <div className="mt-8 ml-6 w-px h-8 bg-gray-300"></div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="py-20">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-12">What Our Clients Say</h2>
            <div className="bg-gradient-to-br from-glamlink-teal/10 to-cyan-50 rounded-2xl p-8 md:p-12">
              <div className="space-y-8">
                <div>
                  <svg className="w-12 h-12 text-glamlink-teal mx-auto mb-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                  </svg>
                  <p className="text-xl text-gray-700 leading-relaxed mb-6">"The before and after photo albums and clips made it so easy to pick the right pro. I booked my first treatment and can't wait for next week."</p>
                  <div>
                    <p className="font-semibold text-gray-900">Mary Madison</p>
                    <p className="text-gray-600">User</p>
                  </div>
                </div>
                <div>
                  <p className="text-xl text-gray-700 leading-relaxed mb-6">"I love that Glamlink has everything beauty in one place-booking, reviews and even shopping. Total game-changer."</p>
                  <div>
                    <p className="font-semibold text-gray-900">Olivia Hart</p>
                    <p className="text-gray-600">User</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-glamlink-teal to-cyan-600">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center text-white">
            <h2 className="text-3xl font-bold mb-8">Meet The Pros, Shop Their Secrets, Elevate Your Best Self</h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button onClick={() => setShowDownloadDialog(true)} className="px-8 py-3 bg-white text-glamlink-teal text-base font-semibold rounded-full hover:bg-gray-100 transition-colors">
                Create Free Account
              </button>
            </div>
          </div>
        </div>
      </section>
      <UserDownloadDialog isOpen={showDownloadDialog} onClose={() => setShowDownloadDialog(false)} />
    </div>
  );
}
