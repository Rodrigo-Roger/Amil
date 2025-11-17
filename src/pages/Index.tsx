import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import LeadForm from "@/components/LeadForm";
import FeaturesSection from "@/components/FeaturesSection";
import Footer from "@/components/Footer";
import FloatingBanner from "@/components/FloatingBanner";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        {/* Hero Section with Form */}
        <HeroSection />
        
        {/* Features Section */}
        <FeaturesSection />
        
        {/* Trust Section */}
        <section className="py-12 md:py-16 bg-white">
          <div className="container mx-auto px-6 lg:px-8 text-center">
            <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-6 md:mb-8">
              Mais de 6 milhões de beneficiários atendidos
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="space-y-2">
                <div className="text-3xl font-bold text-primary">45+</div>
                <div className="text-sm font-medium text-muted-foreground">Anos de inovação</div>
              </div>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-primary">6M+</div>
                <div className="text-sm font-medium text-muted-foreground">Beneficiários atendidos</div>
              </div>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-primary">#1</div>
                <div className="text-sm font-medium text-muted-foreground">Líder em saúde suplementar</div>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
      <FloatingBanner />
    </div>
  );
};

export default Index;
