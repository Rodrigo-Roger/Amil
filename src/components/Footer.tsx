const Footer = () => {
  return (
    <footer className="bg-card border-t border-border py-6 md:py-8 mt-12 md:mt-16">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <img 
              src="/lovable-uploads/f2538c86-6ba7-41bf-bf15-1574e88048f8.png" 
              alt="AMIL Saúde" 
              className="h-8"
            />
          </div>
          
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>
              <strong>Mont Seguro Corretora</strong> - Corretor Especializado AMIL Saúde
            </p>
            <p>
              Oferecemos os melhores planos de saúde empresarial com toda a inovação e excelência AMIL.
            </p>
          </div>

          <div className="border-t border-border pt-4 text-xs text-muted-foreground">
            <p>
              © 2024 Mont Seguro Corretora. Todos os direitos reservados.
            </p>
            <p className="mt-1">
              AMIL é uma marca registrada da UnitedHealth Group.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;