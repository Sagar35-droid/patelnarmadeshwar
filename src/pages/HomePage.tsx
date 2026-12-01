import React, { useEffect } from 'react';
import { updatePageSEO } from '../utils/seo';
import { HeroSection } from '../components/home/HeroSection';
import { HomeCategorySection } from '../components/home/HomeCategorySection';
import { FeaturedProducts } from '../components/home/FeaturedProducts';
import { WhyChooseUs } from '../components/home/WhyChooseUs';
import { WorkshopPackagingSection } from '../components/home/WorkshopPackagingSection';
import { CustomerReviewsSection } from '../components/common/CustomerReviewsSection';
import { CustomerSupportAssuranceSection } from '../components/common/CustomerSupportAssuranceSection';
import { AssociatedWebsiteSection } from '../components/common/AssociatedWebsiteSection';
import { HomeBlogPreviewSection } from '../components/home/HomeBlogPreviewSection';
import { CustomSizeEnquirySection } from '../components/home/CustomSizeEnquirySection';
import { AboutPreviewSection } from '../components/home/AboutPreviewSection';
import { BakawanLocationSection } from '../components/home/BakawanLocationSection';
import { AboutFounderSection } from '../components/home/AboutSagarSection';
import { HomeFAQSection, HOME_FAQS } from '../components/home/HomeFAQSection';
import { useRouter } from '../context/RouterContext';
import { getGeneralWhatsAppLink, trackWhatsAppConversion } from '../utils/whatsapp';
import { MessageCircle, PhoneCall } from 'lucide-react';
import { PRODUCTS } from '../data/products';

export const HomePage: React.FC = () => {
  const { navigate } = useRouter();

  useEffect(() => {
    // Top 20 verified products for ItemList schema
    const featuredItems = PRODUCTS.slice(0, 20).map((product, idx) => ({
      position: idx + 1,
      name: product.name,
      url: `/products/${product.id}`,
      image: product.mainImage,
      price: product.price
    }));

    updatePageSEO({
      title: 'Original & Natural Narmadeshwar Shivling | Bakawan, MP',
      description: 'Buy Original & Natural Narmadeshwar Shivling from Bakawan, MP. Real Narmada river stone Shivling with Jaladhari (बकावां शिवलिंग), measured weights & crate packing.',
      keywords: [
        'Original Narmadeshwar Shivling',
        'Natural Narmadeshwar Shivling',
        'Narmadeshwar Shivling',
        'Real Narmadeshwar Shivling',
        'Original Narmada Shivling',
        'Natural Narmada Shivling',
        'Narmada River Shivling',
        'Real Narmada River Shivling',
        'Original Narmada Stone Shivling',
        'Natural Narmada River Stone Shivling',
        'Narmadeshwar Shivling from Bakawan',
        'Bakawan Shivling',
        'Akhand Narmadeshwar Shivling',
        'Narmadeshwar Shivling with Jaladhari',
        'बकावा शिवलिंग',
        'बकावां शिवलिंग',
        'असली नर्मदेश्वर शिवलिंग',
        'प्राकृतिक नर्मदेश्वर शिवलिंग',
        'नर्मदा नदी का शिवलिंग',
        'असली नर्मदा शिवलिंग'
      ],
      canonicalPath: '/',
      ogImage: '/images/showcase/hero-shivling.jpg',
      imageAlt: 'Original and Natural Narmadeshwar Shivling with stone Jaladhari from Bakawan, Madhya Pradesh',
      itemListData: featuredItems,
      faqList: HOME_FAQS.map((faq) => ({
        question: faq.question,
        answer: faq.answer
      }))
    });
  }, []);

  const whatsappUrl = getGeneralWhatsAppLink('Namaste! Mujhe Authentic Narmadeshwar Shivling ke baare mein jankari chahiye.');

  return (
    <main className="min-h-screen bg-white">
      {/* 1. Editorial Hero Showcase with Bakawan Origin & Trust Highlights */}
      <HeroSection />

      {/* 2. Shop by Shivling Size & Product Category */}
      <HomeCategorySection />

      {/* 3. Featured Natural Shivling Collection */}
      <FeaturedProducts />

      {/* 4. Why Choose Authentic Narmadeshwar */}
      <WhyChooseUs />

      {/* 5. Bakawan Workshop Selection & Cushioned Wooden Box Packaging */}
      <WorkshopPackagingSection />

      {/* 6. Real Customer Reviews & Videos */}
      <CustomerReviewsSection />

      {/* 7. Customer Support & After-Sales Assurance */}
      <CustomerSupportAssuranceSection variant="ivory" />

      {/* 8. Our Associated Website (Keshrilal Patel Disclosure) */}
      <AssociatedWebsiteSection variant="light" />

      {/* 8. Related Articles & Sacred Knowledge */}
      <HomeBlogPreviewSection />

      {/* 9. Custom Size Enquiry Callout */}
      <CustomSizeEnquirySection />

      {/* 10. Original Narmadeshwar Characteristics & Importance */}
      <AboutPreviewSection />

      {/* 11. About Founder Keshrilal Patel & Bakawan Heritage */}
      <AboutFounderSection />

      {/* 12. Bakawan Location & Map */}
      <BakawanLocationSection />

      {/* 13. Sacred Knowledge & FAQ Section */}
      <HomeFAQSection />

      {/* 14. Final Devotional WhatsApp Call to Action */}
      <section className="py-16 bg-[#1A1A1A] text-white relative overflow-hidden border-t-2 border-[#C5A059]">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-5 relative z-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C5A059]">
            हर हर महादेव · बकावां, मध्य प्रदेश
          </p>

          <h2 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight text-balance">
            आज ही अपने घर के लिए पवित्र नर्मदेश्वर शिवलिंग चुनें
          </h2>

          <p className="text-stone-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Explore our authentic collection of natural Narmada River stone Shivlings from Bakawan, Madhya Pradesh. Direct consultation, live photo/video inspection, and payment options discussed on WhatsApp.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={whatsappUrl}
              onClick={() => trackWhatsAppConversion()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-sm sm:text-base shadow-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
              <span>WhatsApp पर सीधे बात करें</span>
            </a>

            <button
              type="button"
              onClick={() => navigate('/enquiry')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white hover:bg-[#F3EFE9] text-[#1A1A1A] font-bold text-sm sm:text-base shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer border border-[#C5A059] whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4 text-[#8B6508]" />
              <span>Enquiry Form भरें</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
