import Image from "next/image";
import { FoundingPro } from "../types";

interface ProCardProps {
  pro: FoundingPro;
}

export default function ProCard({ pro }: ProCardProps) {
  const getCertColor = (level: string) => {
    switch (level) {
      case "Bronze": return "from-amber-600 to-amber-700";
      case "Silver": return "from-gray-400 to-gray-500";
      case "Gold": return "from-yellow-500 to-yellow-600";
      case "Platinum": return "from-purple-600 to-purple-700";
      default: return "from-gray-400 to-gray-500";
    }
  };

  return (
    <div className="group">
      <div className="relative bg-gray-800/50 backdrop-blur-sm rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-glamlink-teal/20 transition-all duration-300">
        <div className="relative h-80 overflow-hidden">
          <Image
            src="/images/cover_1_edited.png"
            alt={pro.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          
          {pro.isFounder && (
            <div className="absolute top-4 right-4 z-20 bg-gradient-to-r from-glamlink-teal to-cyan-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
              Founder
            </div>
          )}

          {/* Certification badge - hidden for now */}
          {/* <div className={`absolute top-4 left-4 z-20 bg-gradient-to-r ${getCertColor(pro.certificationLevel)} text-white px-3 py-1 rounded-full text-sm font-semibold`}>
            {pro.certificationLevel}
          </div> */}
        </div>

        <div className="p-6">
          <h4 className="text-2xl font-bold text-white mb-2">
            {pro.name}
          </h4>
          <p className="text-gray-300 mb-1">{pro.title}</p>
          <p className="text-gray-400 text-sm mb-2">{pro.location}</p>
          <p className="text-gray-500 text-xs">{pro.yearsExperience} years experience</p>
        </div>
      </div>
    </div>
  );
}