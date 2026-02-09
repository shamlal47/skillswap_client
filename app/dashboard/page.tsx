import { Footer } from "@/components/footer";
import { HeroSection } from "@/components/hero-section";
import { HowItWorksSection } from "@/components/how-it-works";
import { Navbar } from "@/components/navbar";
import { SkillCategoriesSection } from "@/components/skill-set";
import { TestimonialsSection } from "@/components/testimonial";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-background matrix-bg relative overflow-hidden">
      <HeroSection />
      <HowItWorksSection />
      <SkillCategoriesSection />
      <TestimonialsSection />
      <Footer />
    </main>
  );
}
