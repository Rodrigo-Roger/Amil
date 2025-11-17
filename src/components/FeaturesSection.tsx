import { Shield, Users, Award, Clock, Heart, Stethoscope } from "lucide-react";

const FeaturesSection = () => {
  const features = [
    {
      icon: Shield,
      title: "Rede Própria AMIL",
      description: "Hospitais e clínicas próprias com padrão de excelência exclusivo AMIL."
    },
    {
      icon: Users,
      title: "Cobertura Nacional",
      description: "Atendimento em todo Brasil com a maior rede credenciada do país."
    },
    {
      icon: Award,
      title: "Centros de Excelência",
      description: "Acesso aos melhores hospitais e profissionais especializados."
    },
    {
      icon: Clock,
      title: "Atendimento 24h",
      description: "Central de relacionamento e emergência 24 horas, 7 dias por semana."
    },
    {
      icon: Heart,
      title: "Programas de Saúde",
      description: "Iniciativas de medicina preventiva e promoção da qualidade de vida."
    },
    {
      icon: Stethoscope,
      title: "Inovação em Saúde",
      description: "Tecnologia de ponta e soluções digitais para facilitar seu cuidado."
    }
  ];

  return (
    <section className="py-12 md:py-16 bg-secondary/30">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Por que escolher a AMIL?
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Mais de 45 anos inovando em saúde, oferecendo as melhores soluções para sua empresa
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white p-5 md:p-6 rounded-lg shadow-sm border border-border hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;