import Link from "next/link";
import { IoSparkles, IoRocketOutline } from "react-icons/io5";

export function CallToAction() {
  return (
    <section className="lg:py-16 py-10 bg-white border-t border-[#E4E8F2]">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#245BFF]/10 text-[#245BFF] rounded-full text-xs sm:text-sm font-semibold mb-4">
            <IoSparkles className="text-base" />
            <span>Start Creating Now</span>
          </div>
          <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-[#10132E] mb-3">
            Ready to Spin Your Wheel?
          </h2>
          <p className="lg:text-base text-sm text-[#59627B] lg:mb-6 mb-5">
            Create your custom random picker wheel in seconds — no signup required.
          </p>
          <Link
            href="/wheel"
            className="inline-flex items-center gap-2 rounded-xl sp-btn-primary sm:px-7 sm:py-3.5 px-6 py-3 sm:text-base text-sm font-bold text-white shadow-md hover:shadow-lg transition-all"
          >
            <IoRocketOutline className="sm:text-xl text-lg" />
            <span>Create Free Wheel</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
