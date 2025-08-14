import PaginationCarouselClean from "@/lib/pages/for-professionals/components/PaginationCarouselClean";
import PassionIntoPowerSection from "@/lib/pages/for-professionals/components/PassionIntoPowerSection";
import TwoBoxesSection from "@/lib/pages/for-professionals/components/TwoBoxesSection";
import ExpertiseIntoSalesSection from "@/lib/pages/for-professionals/components/ExpertiseIntoSalesSection";
import EverythingYouNeedSection from "@/lib/pages/for-professionals/components/EverythingYouNeedSection";
import FinalCTASection from "@/lib/pages/for-professionals/components/FinalCTASection";

export default function ForProfessionalsPage() {
  return (
    <div className="min-h-screen bg-white -mt-8">
        {/* Paginated Carousel - Combined Clean Version */}
        <PaginationCarouselClean />
        
        {/* Passion Into Power Section */}
        <PassionIntoPowerSection />
        
        {/* Two Boxes Section */}
        <TwoBoxesSection />
        
        {/* Expertise Into Sales Section */}
        <ExpertiseIntoSalesSection />
        
        {/* Everything You Need Section */}
        <EverythingYouNeedSection />
        
        {/* Final CTA Section */}
        <FinalCTASection />
    </div>
  );
}