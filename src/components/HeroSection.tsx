import LeadForm from "@/components/LeadForm";
import amilHero from "@/assets/amil-hero.webp";

const HeroSection = () => {
  return (
    <section className="relative bg-gradient-hero min-h-screen flex items-center overflow-hidden pt-0 pb-4">
      {/* Content */}
      <div className="container mx-auto px-3 lg:px-4 relative z-10 max-w-5xl pt-2">
        <div className="grid lg:grid-cols-2 gap-3 md:gap-4 items-center justify-items-center">
          {/* Left Column - Content with Image */}
          <div className="text-white space-y-3 text-center lg:text-left w-full">
            <div className="space-y-1">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight" style={{ color: 'hsl(50 100% 60%)' }}>
                Vem pra Amil.
              </h1>
              <p className="text-xl sm:text-2xl lg:text-3xl font-normal text-white">
                O melhor plano do Brasil.
              </p>
            </div>
            
            {/* Image with circular border and text */}
            <div className="relative max-w-md mx-auto lg:mx-0 mt-3 lg:mt-4">
              <img 
                src={amilHero} 
                alt="Amil - Os melhores planos" 
                className="w-full h-auto rounded-lg"
              />
            </div>
          </div>

          {/* Right Column - Form */}
          <div className="flex items-center justify-center w-full">
            <div className="w-full max-w-md">
              <LeadForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;