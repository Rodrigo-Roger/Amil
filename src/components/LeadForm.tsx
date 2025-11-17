import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { 
  leadFormSchema, 
  type LeadFormData, 
  sanitizeInput, 
  sanitizeUTMParams, 
  sanitizeUserAgent, 
  sanitizeURL 
} from "@/lib/validation";
import { 
  formRateLimiter, 
  generateFormToken, 
  validateFormToken, 
  createSafeError,
  detectSuspiciousInput 
} from "@/lib/security";

interface UTMParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  utm_id?: string;
  utm_campaign_id?: string;
  utm_adgroup?: string;
  utm_adgroup_id?: string;
  utm_ad_id?: string;
  matchtype?: string;
  device?: string;
  network?: string;
  searchterm?: string;
  placement?: string;
  targetid?: string;
  feeditemid?: string;
  loc_interest_ms?: string;
  loc_physical_ms?: string;
  random?: string;
}

const LeadForm = () => {
  const [formData, setFormData] = useState<LeadFormData>({
    name: "",
    phone: "",
    email: "",
    companySize: "",
  });
  const [currentPlan, setCurrentPlan] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof LeadFormData, string>>>({});
  const [currentStep, setCurrentStep] = useState(1);
  const [ageGroups, setAgeGroups] = useState<Record<string, number>>({
    "00-18": 0,
    "19-23": 0,
    "24-28": 0,
    "29-33": 0,
    "34-38": 0,
    "39-43": 0,
    "44-48": 0,
    "49-53": 0,
    "54-58": 0,
    "59+": 0,
  });
  const [preferredHospitals, setPreferredHospitals] = useState("");
  const [preExistingConditions, setPreExistingConditions] = useState("");
  const { toast } = useToast();
  const ageRows: string[][] = [
    ["00-18", "19-23", "24-28"],
    ["29-33", "34-38", "39-43"],
    ["44-48", "49-53", "54-58"],
  ];
  const lastAge = "59+";

  const getUTMParams = (): UTMParams => {
    const urlParams = new URLSearchParams(window.location.search);
    return {
      utm_campaign: urlParams.get('utm_campaign') || '',
      utm_source: urlParams.get('utm_source') || '',
      utm_medium: urlParams.get('utm_medium') || '',
      utm_term: urlParams.get('utm_term') || '',
      utm_content: urlParams.get('utm_content') || '',
      utm_id: urlParams.get('utm_id') || '',
      utm_campaign_id: urlParams.get('utm_campaign_id') || '',
      utm_adgroup: urlParams.get('utm_adgroup') || '',
      utm_adgroup_id: urlParams.get('utm_adgroup_id') || '',
      utm_ad_id: urlParams.get('utm_ad_id') || '',
      matchtype: urlParams.get('matchtype') || '',
      device: urlParams.get('device') || '',
      network: urlParams.get('network') || '',
      searchterm: urlParams.get('searchterm') || '',
      placement: urlParams.get('placement') || '',
      targetid: urlParams.get('targetid') || '',
      feeditemid: urlParams.get('feeditemid') || '',
      loc_interest_ms: urlParams.get('loc_interest_ms') || '',
      loc_physical_ms: urlParams.get('loc_physical_ms') || '',
      random: urlParams.get('random') || '',
    };
  };

  const removePhoneFormatting = (phone: string): string => {
    return phone.replace(/\D/g, '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    // Rate limiting check
    const userIdentifier = formData.email || formData.phone || 'anonymous';
    if (!formRateLimiter.canSubmit(userIdentifier)) {
      const remainingTime = Math.ceil(formRateLimiter.getRemainingTime(userIdentifier) / 1000);
      toast({
        title: "Muitas tentativas",
        description: `Tente novamente em ${remainingTime} segundos.`,
        variant: "destructive",
      });
      return;
    }

    try {
      const validatedData = leadFormSchema.parse(formData);
      
      setIsLoading(true);

      // Generate security token
      const formToken = generateFormToken();

      const utmParams = getUTMParams();
      const sanitizedUTM = sanitizeUTMParams(utmParams as Record<string, string | undefined>);
      
      // Create FormData object for the webhook
      const webhookData = new FormData();
      
      // Sanitized lead fields
      webhookData.append('fields[name][value]', sanitizeInput(validatedData.name));
      webhookData.append('fields[name][required]', '1');
      
      webhookData.append('fields[phone][value]', sanitizeInput(removePhoneFormatting(validatedData.phone)));
      webhookData.append('fields[phone][required]', '1');
      
      webhookData.append('fields[email][value]', sanitizeInput(validatedData.email || ''));
      webhookData.append('fields[email][required]', '0');
      
      webhookData.append('fields[current_plan][value]', sanitizeInput(currentPlan));
      webhookData.append('fields[current_plan][required]', '0');
      
      webhookData.append('fields[company_size][value]', sanitizeInput(validatedData.companySize));
      webhookData.append('fields[company_size][required]', '1');
      
      // Sanitized UTM parameters
      webhookData.append('fields[utm_source][value]', sanitizedUTM.utm_source || '');
      webhookData.append('fields[utm_source][required]', '0');
      
      webhookData.append('fields[utm_medium][value]', sanitizedUTM.utm_medium || '');
      webhookData.append('fields[utm_medium][required]', '0');
      
      webhookData.append('fields[utm_campaign][value]', sanitizedUTM.utm_campaign || '');
      webhookData.append('fields[utm_campaign][required]', '0');
      
      webhookData.append('fields[utm_term][value]', sanitizedUTM.utm_term || '');
      webhookData.append('fields[utm_term][required]', '0');
      
      webhookData.append('fields[utm_content][value]', sanitizedUTM.utm_content || '');
      webhookData.append('fields[utm_content][required]', '0');
      
      webhookData.append('fields[utm_id][value]', sanitizedUTM.utm_id || '');
      webhookData.append('fields[utm_id][required]', '0');
      
      webhookData.append('fields[utm_campaign_id][value]', sanitizedUTM.utm_campaign_id || '');
      webhookData.append('fields[utm_campaign_id][required]', '0');
      
      webhookData.append('fields[utm_adgroup][value]', sanitizedUTM.utm_adgroup || '');
      webhookData.append('fields[utm_adgroup][required]', '0');
      
      webhookData.append('fields[utm_adgroup_id][value]', sanitizedUTM.utm_adgroup_id || '');
      webhookData.append('fields[utm_adgroup_id][required]', '0');
      
      webhookData.append('fields[utm_ad_id][value]', sanitizedUTM.utm_ad_id || '');
      webhookData.append('fields[utm_ad_id][required]', '0');
      
      webhookData.append('fields[matchtype][value]', sanitizedUTM.matchtype || '');
      webhookData.append('fields[matchtype][required]', '0');
      
      webhookData.append('fields[device][value]', sanitizedUTM.device || '');
      webhookData.append('fields[device][required]', '0');
      
      webhookData.append('fields[network][value]', sanitizedUTM.network || '');
      webhookData.append('fields[network][required]', '0');
      
      webhookData.append('fields[searchterm][value]', sanitizedUTM.searchterm || '');
      webhookData.append('fields[searchterm][required]', '0');
      
      webhookData.append('fields[placement][value]', sanitizedUTM.placement || '');
      webhookData.append('fields[placement][required]', '0');
      
      webhookData.append('fields[targetid][value]', sanitizedUTM.targetid || '');
      webhookData.append('fields[targetid][required]', '0');
      
      webhookData.append('fields[feeditemid][value]', sanitizedUTM.feeditemid || '');
      webhookData.append('fields[feeditemid][required]', '0');
      
      webhookData.append('fields[loc_interest_ms][value]', sanitizedUTM.loc_interest_ms || '');
      webhookData.append('fields[loc_interest_ms][required]', '0');
      
      webhookData.append('fields[loc_physical_ms][value]', sanitizedUTM.loc_physical_ms || '');
      webhookData.append('fields[loc_physical_ms][required]', '0');
      
      webhookData.append('fields[random][value]', sanitizedUTM.random || '');
      webhookData.append('fields[random][required]', '0');

      // Additional sanitized tracking fields
      webhookData.append('page_url', sanitizeURL(window.location.href));
      webhookData.append('user_agent', sanitizeUserAgent(navigator.userAgent));
      webhookData.append('form_token', formToken);
      webhookData.append('timestamp', Date.now().toString());

      console.log('Enviando dados para webhook:', 'https://n8n.montseguro.link/webhook/planos');
      console.log('Dados do formulário:', Object.fromEntries(webhookData));
      
      const response = await fetch('https://n8n.montseguro.link/webhook/planos', {
        method: 'POST',
        body: webhookData,
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'Accept': 'application/json',
        },
      });

      console.log('Resposta do webhook:', response.status, response.statusText);
      
      if (response.ok) {
        console.log('Formulário enviado com sucesso!');
        toast({
          title: "Sucesso!",
          description: "Seus dados foram enviados aos especialistas!",
        });
        
        // Move to next step
        setCurrentStep(2);
      } else {
        console.error('Erro no webhook:', response.status, await response.text());
        throw createSafeError('server');
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        // Handle validation errors
        const zodError = error as any;
        const newErrors: Partial<Record<keyof LeadFormData, string>> = {};
        zodError.errors?.forEach((err: any) => {
          if (err.path?.[0]) {
            newErrors[err.path[0] as keyof LeadFormData] = err.message;
          }
        });
        setErrors(newErrors);
        
        toast({
          title: "Dados inválidos",
          description: "Verifique os campos marcados em vermelho.",
          variant: "destructive",
        });
      } else {
        console.error('Form submission error:', error);
        
        // Set all fields as having errors to highlight them in red
        setErrors({
          name: "Erro ao enviar",
          phone: "Erro ao enviar", 
          email: "Erro ao enviar",
          companySize: "Erro ao enviar"
        });
        
        toast({
          title: "Erro",
          description: error instanceof Error ? error.message : "Houve um erro ao enviar seus dados. Tente novamente.",
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAgeGroupSubmit = async () => {
    setIsLoading(true);
    try {
      const webhookData = new FormData();
      const formToken = generateFormToken();
      const utmParams = getUTMParams();
      const sanitizedUTM = sanitizeUTMParams(utmParams as Record<string, string | undefined>);
      
      // Dados básicos
      webhookData.append('fields[name][value]', sanitizeInput(formData.name));
      webhookData.append('fields[name][required]', '1');
      webhookData.append('fields[phone][value]', sanitizeInput(removePhoneFormatting(formData.phone)));
      webhookData.append('fields[phone][required]', '1');
      webhookData.append('fields[email][value]', sanitizeInput(formData.email || ''));
      webhookData.append('fields[email][required]', '0');
      webhookData.append('fields[current_plan][value]', sanitizeInput(currentPlan));
      webhookData.append('fields[current_plan][required]', '0');
      webhookData.append('fields[company_size][value]', sanitizeInput(formData.companySize));
      webhookData.append('fields[company_size][required]', '1');
      
      // UTMs
      webhookData.append('fields[utm_source][value]', sanitizedUTM.utm_source || '');
      webhookData.append('fields[utm_medium][value]', sanitizedUTM.utm_medium || '');
      webhookData.append('fields[utm_campaign][value]', sanitizedUTM.utm_campaign || '');
      webhookData.append('fields[utm_term][value]', sanitizedUTM.utm_term || '');
      webhookData.append('fields[utm_content][value]', sanitizedUTM.utm_content || '');
      webhookData.append('fields[utm_id][value]', sanitizedUTM.utm_id || '');
      webhookData.append('fields[utm_campaign_id][value]', sanitizedUTM.utm_campaign_id || '');
      webhookData.append('fields[utm_adgroup][value]', sanitizedUTM.utm_adgroup || '');
      webhookData.append('fields[utm_adgroup_id][value]', sanitizedUTM.utm_adgroup_id || '');
      webhookData.append('fields[utm_ad_id][value]', sanitizedUTM.utm_ad_id || '');
      webhookData.append('fields[matchtype][value]', sanitizedUTM.matchtype || '');
      webhookData.append('fields[device][value]', sanitizedUTM.device || '');
      webhookData.append('fields[network][value]', sanitizedUTM.network || '');
      webhookData.append('fields[searchterm][value]', sanitizedUTM.searchterm || '');
      webhookData.append('fields[placement][value]', sanitizedUTM.placement || '');
      webhookData.append('fields[targetid][value]', sanitizedUTM.targetid || '');
      webhookData.append('fields[feeditemid][value]', sanitizedUTM.feeditemid || '');
      webhookData.append('fields[loc_interest_ms][value]', sanitizedUTM.loc_interest_ms || '');
      webhookData.append('fields[loc_physical_ms][value]', sanitizedUTM.loc_physical_ms || '');
      webhookData.append('fields[random][value]', sanitizedUTM.random || '');
      
      // Idades
      Object.entries(ageGroups).forEach(([range, count]) => {
        webhookData.append(`fields[age_${range}][value]`, count.toString());
      });
      
      // Tracking
      webhookData.append('page_url', sanitizeURL(window.location.href));
      webhookData.append('user_agent', sanitizeUserAgent(navigator.userAgent));
      webhookData.append('form_token', formToken);
      webhookData.append('timestamp', Date.now().toString());
      
      const response = await fetch('https://n8n.montseguro.link/webhook/planos', {
        method: 'POST',
        body: webhookData,
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'Accept': 'application/json',
        },
      });
      
      if (response.ok) {
        setCurrentStep(3);
      }
    } catch (error) {
      console.error('Error submitting age groups:', error);
      toast({
        title: "Erro",
        description: "Erro ao enviar. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleHospitalsSubmit = async () => {
    setIsLoading(true);
    try {
      const webhookData = new FormData();
      const formToken = generateFormToken();
      const utmParams = getUTMParams();
      const sanitizedUTM = sanitizeUTMParams(utmParams as Record<string, string | undefined>);
      
      // Dados básicos
      webhookData.append('fields[name][value]', sanitizeInput(formData.name));
      webhookData.append('fields[name][required]', '1');
      webhookData.append('fields[phone][value]', sanitizeInput(removePhoneFormatting(formData.phone)));
      webhookData.append('fields[phone][required]', '1');
      webhookData.append('fields[email][value]', sanitizeInput(formData.email || ''));
      webhookData.append('fields[email][required]', '0');
      webhookData.append('fields[current_plan][value]', sanitizeInput(currentPlan));
      webhookData.append('fields[current_plan][required]', '0');
      webhookData.append('fields[company_size][value]', sanitizeInput(formData.companySize));
      webhookData.append('fields[company_size][required]', '1');
      
      // UTMs
      webhookData.append('fields[utm_source][value]', sanitizedUTM.utm_source || '');
      webhookData.append('fields[utm_medium][value]', sanitizedUTM.utm_medium || '');
      webhookData.append('fields[utm_campaign][value]', sanitizedUTM.utm_campaign || '');
      webhookData.append('fields[utm_term][value]', sanitizedUTM.utm_term || '');
      webhookData.append('fields[utm_content][value]', sanitizedUTM.utm_content || '');
      webhookData.append('fields[utm_id][value]', sanitizedUTM.utm_id || '');
      webhookData.append('fields[utm_campaign_id][value]', sanitizedUTM.utm_campaign_id || '');
      webhookData.append('fields[utm_adgroup][value]', sanitizedUTM.utm_adgroup || '');
      webhookData.append('fields[utm_adgroup_id][value]', sanitizedUTM.utm_adgroup_id || '');
      webhookData.append('fields[utm_ad_id][value]', sanitizedUTM.utm_ad_id || '');
      webhookData.append('fields[matchtype][value]', sanitizedUTM.matchtype || '');
      webhookData.append('fields[device][value]', sanitizedUTM.device || '');
      webhookData.append('fields[network][value]', sanitizedUTM.network || '');
      webhookData.append('fields[searchterm][value]', sanitizedUTM.searchterm || '');
      webhookData.append('fields[placement][value]', sanitizedUTM.placement || '');
      webhookData.append('fields[targetid][value]', sanitizedUTM.targetid || '');
      webhookData.append('fields[feeditemid][value]', sanitizedUTM.feeditemid || '');
      webhookData.append('fields[loc_interest_ms][value]', sanitizedUTM.loc_interest_ms || '');
      webhookData.append('fields[loc_physical_ms][value]', sanitizedUTM.loc_physical_ms || '');
      webhookData.append('fields[random][value]', sanitizedUTM.random || '');
      
      // Idades
      Object.entries(ageGroups).forEach(([range, count]) => {
        webhookData.append(`fields[age_${range}][value]`, count.toString());
      });
      
      // Hospitais preferidos
      webhookData.append('fields[preferred_hospitals][value]', sanitizeInput(preferredHospitals));
      webhookData.append('fields[preferred_hospitals][required]', '0');
      
      // Tracking
      webhookData.append('page_url', sanitizeURL(window.location.href));
      webhookData.append('user_agent', sanitizeUserAgent(navigator.userAgent));
      webhookData.append('form_token', formToken);
      webhookData.append('timestamp', Date.now().toString());
      
      const response = await fetch('https://n8n.montseguro.link/webhook/planos', {
        method: 'POST',
        body: webhookData,
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'Accept': 'application/json',
        },
      });
      
      if (response.ok) {
        setCurrentStep(4);
      }
    } catch (error) {
      console.error('Error submitting hospitals:', error);
      toast({
        title: "Erro",
        description: "Erro ao enviar. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleConditionsSubmit = async () => {
    setIsLoading(true);
    try {
      const webhookData = new FormData();
      const formToken = generateFormToken();
      const utmParams = getUTMParams();
      const sanitizedUTM = sanitizeUTMParams(utmParams as Record<string, string | undefined>);
      
      // Dados básicos
      webhookData.append('fields[name][value]', sanitizeInput(formData.name));
      webhookData.append('fields[name][required]', '1');
      webhookData.append('fields[phone][value]', sanitizeInput(removePhoneFormatting(formData.phone)));
      webhookData.append('fields[phone][required]', '1');
      webhookData.append('fields[email][value]', sanitizeInput(formData.email || ''));
      webhookData.append('fields[email][required]', '0');
      webhookData.append('fields[current_plan][value]', sanitizeInput(currentPlan));
      webhookData.append('fields[current_plan][required]', '0');
      webhookData.append('fields[company_size][value]', sanitizeInput(formData.companySize));
      webhookData.append('fields[company_size][required]', '1');
      
      // UTMs
      webhookData.append('fields[utm_source][value]', sanitizedUTM.utm_source || '');
      webhookData.append('fields[utm_medium][value]', sanitizedUTM.utm_medium || '');
      webhookData.append('fields[utm_campaign][value]', sanitizedUTM.utm_campaign || '');
      webhookData.append('fields[utm_term][value]', sanitizedUTM.utm_term || '');
      webhookData.append('fields[utm_content][value]', sanitizedUTM.utm_content || '');
      webhookData.append('fields[utm_id][value]', sanitizedUTM.utm_id || '');
      webhookData.append('fields[utm_campaign_id][value]', sanitizedUTM.utm_campaign_id || '');
      webhookData.append('fields[utm_adgroup][value]', sanitizedUTM.utm_adgroup || '');
      webhookData.append('fields[utm_adgroup_id][value]', sanitizedUTM.utm_adgroup_id || '');
      webhookData.append('fields[utm_ad_id][value]', sanitizedUTM.utm_ad_id || '');
      webhookData.append('fields[matchtype][value]', sanitizedUTM.matchtype || '');
      webhookData.append('fields[device][value]', sanitizedUTM.device || '');
      webhookData.append('fields[network][value]', sanitizedUTM.network || '');
      webhookData.append('fields[searchterm][value]', sanitizedUTM.searchterm || '');
      webhookData.append('fields[placement][value]', sanitizedUTM.placement || '');
      webhookData.append('fields[targetid][value]', sanitizedUTM.targetid || '');
      webhookData.append('fields[feeditemid][value]', sanitizedUTM.feeditemid || '');
      webhookData.append('fields[loc_interest_ms][value]', sanitizedUTM.loc_interest_ms || '');
      webhookData.append('fields[loc_physical_ms][value]', sanitizedUTM.loc_physical_ms || '');
      webhookData.append('fields[random][value]', sanitizedUTM.random || '');
      
      // Idades
      Object.entries(ageGroups).forEach(([range, count]) => {
        webhookData.append(`fields[age_${range}][value]`, count.toString());
      });
      
      // Hospitais preferidos
      webhookData.append('fields[preferred_hospitals][value]', sanitizeInput(preferredHospitals));
      webhookData.append('fields[preferred_hospitals][required]', '0');
      
      // Condições pré-existentes
      webhookData.append('fields[pre_existing_conditions][value]', sanitizeInput(preExistingConditions));
      webhookData.append('fields[pre_existing_conditions][required]', '0');
      
      // Tracking
      webhookData.append('page_url', sanitizeURL(window.location.href));
      webhookData.append('user_agent', sanitizeUserAgent(navigator.userAgent));
      webhookData.append('form_token', formToken);
      webhookData.append('timestamp', Date.now().toString());
      
      const response = await fetch('https://n8n.montseguro.link/webhook/planos', {
        method: 'POST',
        body: webhookData,
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'Accept': 'application/json',
        },
      });
      
      if (response.ok) {
        window.location.href = 'https://obrigado.montseguro.com.br';
      }
    } catch (error) {
      console.error('Error submitting conditions:', error);
      toast({
        title: "Erro",
        description: "Erro ao enviar. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      {currentStep === 1 && (
        <>
          <div className="text-center pb-4 md:pb-6">
            <h2 className="text-lg md:text-xl font-bold text-white px-2">
              Preencha seus dados abaixo para ser atendido por um corretor especialista.
            </h2>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`h-14 text-base bg-white ${errors.name ? 'border-destructive' : ''}`}
                required
                maxLength={100}
                placeholder="Nome"
              />
              {errors.name && (
                <p className="text-sm text-white mt-1">{errors.name}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => {
                    let value = e.target.value.replace(/\D/g, '');
                    if (value.length > 11) value = value.slice(0, 11);
                    
                    let formatted = '';
                    if (value.length > 0) {
                      formatted = '(' + value.slice(0, 2);
                      if (value.length > 2) {
                        formatted += ') ' + value.slice(2, 7);
                        if (value.length > 7) {
                          formatted += '-' + value.slice(7, 11);
                        }
                      }
                    }
                    
                    setFormData({ ...formData, phone: formatted });
                  }}
                  className={`h-14 text-base bg-white ${errors.phone ? 'border-destructive' : ''}`}
                  required
                  maxLength={15}
                  placeholder="Telefone"
                />
                {errors.phone && (
                  <p className="text-sm text-white mt-1">{errors.phone}</p>
                )}
              </div>

              <div className="space-y-2">
                <Input
                  id="currentPlan"
                  type="text"
                  value={currentPlan}
                  onChange={(e) => setCurrentPlan(e.target.value)}
                  maxLength={100}
                  className="h-14 text-base bg-white"
                  placeholder="Qual plano você possui?"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Select 
                value={formData.companySize} 
                onValueChange={(value) => setFormData({ ...formData, companySize: value })}
              >
                <SelectTrigger className={`h-14 text-base bg-white ${errors.companySize ? 'border-destructive' : ''}`}>
                  <SelectValue placeholder="Qual o porte da sua empresa?" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MEI">MEI</SelectItem>
                  <SelectItem value="ME">ME</SelectItem>
                  <SelectItem value="LTDA">LTDA</SelectItem>
                  <SelectItem value="EIRELI">EIRELI</SelectItem>
                  <SelectItem value="Ainda não possuo Empresa">Ainda não possuo Empresa</SelectItem>
                </SelectContent>
              </Select>
              {errors.companySize && (
                <p className="text-sm text-white mt-1">{errors.companySize}</p>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full h-14 text-base font-semibold uppercase bg-white text-primary hover:bg-white/90" 
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Enviando...
                </>
              ) : (
                "ENVIAR"
              )}
            </Button>

            <p className="text-xs text-center text-white mt-3">
              Ao enviar os seus dados pessoais, você fica ciente do Comunicado de Privacidade e Termos de Uso e confirma que tem CNPJ.
            </p>
          </form>
        </>
      )}

      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-lg md:text-xl font-bold text-white mb-4 px-2">
              Quais seriam as idades que gostaria de adicionar ao plano?
            </h2>
          </div>
          
          <div className="space-y-3">
            {ageRows.map((row, idx) => (
              <div key={idx} className="grid grid-cols-3 gap-2 md:gap-3">
                {row.map((range) => (
                  <div key={range} className="flex flex-col items-center space-y-1.5">
                    <span className="text-white text-xs md:text-sm font-medium">{range}</span>
                    <div className="flex items-center space-x-1.5 md:space-x-2">
                      <Button
                        type="button"
                        aria-label={`Diminuir quantidade da faixa ${range}`}
                        onClick={() => setAgeGroups(prev => ({ 
                          ...prev, 
                          [range]: Math.max(0, prev[range] - 1) 
                        }))}
                        className="h-7 w-7 md:h-8 md:w-8 p-0 rounded-full bg-white/20 hover:bg-white/30 text-white text-lg"
                      >
                        -
                      </Button>
                      <div className="bg-white/90 rounded-lg px-2 md:px-3 py-1 md:py-1.5 min-w-[36px] md:min-w-[44px] text-center font-semibold text-sm md:text-base">
                        {ageGroups[range]}
                      </div>
                      <Button
                        type="button"
                        aria-label={`Aumentar quantidade da faixa ${range}`}
                        onClick={() => setAgeGroups(prev => ({ 
                          ...prev, 
                          [range]: prev[range] + 1 
                        }))}
                        className="h-7 w-7 md:h-8 md:w-8 p-0 rounded-full bg-white/20 hover:bg-white/30 text-white text-lg"
                      >
                        +
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
            <div className="flex justify-center">
              <div className="flex flex-col items-center space-y-1.5">
                <span className="text-white text-xs md:text-sm font-medium">{lastAge}</span>
                <div className="flex items-center space-x-1.5 md:space-x-2">
                  <Button
                    type="button"
                    aria-label={`Diminuir quantidade da faixa ${lastAge}`}
                    onClick={() => setAgeGroups(prev => ({ 
                      ...prev, 
                      [lastAge]: Math.max(0, prev[lastAge] - 1) 
                    }))}
                    className="h-7 w-7 md:h-8 md:w-8 p-0 rounded-full bg-white/20 hover:bg-white/30 text-white text-lg"
                  >
                    -
                  </Button>
                  <div className="bg-white/90 rounded-lg px-2 md:px-3 py-1 md:py-1.5 min-w-[36px] md:min-w-[44px] text-center font-semibold text-sm md:text-base">
                    {ageGroups[lastAge]}
                  </div>
                  <Button
                    type="button"
                    aria-label={`Aumentar quantidade da faixa ${lastAge}`}
                    onClick={() => setAgeGroups(prev => ({ 
                      ...prev, 
                      [lastAge]: prev[lastAge] + 1 
                    }))}
                    className="h-7 w-7 md:h-8 md:w-8 p-0 rounded-full bg-white/20 hover:bg-white/30 text-white text-lg"
                  >
                    +
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <Button 
            onClick={handleAgeGroupSubmit}
            className="w-full h-12 md:h-14 text-sm md:text-base font-semibold uppercase bg-white text-primary hover:bg-white/90" 
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 md:h-5 w-4 md:w-5 animate-spin" />
                Enviando...
              </>
            ) : (
              "CONTINUAR"
            )}
          </Button>
        </div>
      )}

      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-lg md:text-xl font-bold text-white mb-4 px-2">
              Possui hospitais ou regiões de preferência?
            </h2>
          </div>
          
          <textarea
            value={preferredHospitals}
            onChange={(e) => setPreferredHospitals(e.target.value)}
            className="w-full h-32 p-3 md:p-4 rounded-lg text-sm md:text-base bg-white resize-none"
            placeholder="Digite os hospitais ou regiões de sua preferência..."
            maxLength={500}
          />

          <Button 
            onClick={handleHospitalsSubmit}
            className="w-full h-12 md:h-14 text-sm md:text-base font-semibold uppercase bg-white text-primary hover:bg-white/90" 
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 md:h-5 w-4 md:w-5 animate-spin" />
                Enviando...
              </>
            ) : (
              "CONTINUAR"
            )}
          </Button>
        </div>
      )}

      {currentStep === 4 && (
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-lg md:text-xl font-bold text-white mb-4 px-2">
              Alguém possui alguma doença pré-existente ou realiza terapias?
            </h2>
          </div>
          
          <textarea
            value={preExistingConditions}
            onChange={(e) => setPreExistingConditions(e.target.value)}
            className="w-full h-32 p-3 md:p-4 rounded-lg text-sm md:text-base bg-white resize-none"
            placeholder="Digite se há doenças pré-existentes ou terapias..."
            maxLength={500}
          />

          <Button 
            onClick={handleConditionsSubmit}
            className="w-full h-12 md:h-14 text-sm md:text-base font-semibold uppercase bg-white text-primary hover:bg-white/90" 
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 md:h-5 w-4 md:w-5 animate-spin" />
                Finalizando...
              </>
            ) : (
              "FINALIZAR"
            )}
          </Button>
        </div>
      )}
    </div>
  );
};

export default LeadForm;