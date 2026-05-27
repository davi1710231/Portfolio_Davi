import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Mail, Linkedin, Github, Send, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { useLanguage } from '@/context/LanguageContext.jsx';

// 🔍 CODE REVIEW #14 — Dados de redes sociais duplicados entre ContactPage e Footer
// O array `socialLinks` com os mesmos URLs (LinkedIn, GitHub, Email) aparece tanto
// aqui quanto em `Footer.jsx`. Isso é uma violação do princípio DRY (Don't Repeat
// Yourself). Se o desenvolvedor quiser atualizar uma URL ou adicionar uma rede social,
// precisará alterar pelo menos dois arquivos — clássico "shotgun surgery".
//
// ✅ Sugestão: extrair para um arquivo de constantes compartilhadas:
// `src/constants/socialLinks.js`
// export const SOCIAL_LINKS = [
//   { name: 'LinkedIn', href: 'https://...', icon: Linkedin },
//   { name: 'GitHub',   href: 'https://...', icon: Github },
//   { name: 'Email',    href: 'mailto:...',  icon: Mail },
// ];

const ContactPage = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const socialLinks = [
    {
      name: 'LinkedIn',
      icon: Linkedin,
      href: 'https://www.linkedin.com/in/davivinicius/',
      color: 'hover:text-blue-500',
    },
    {
      name: 'GitHub',
      icon: Github,
      href: 'https://github.com/davi1710231',
      color: 'hover:text-gray-400',
    },
    {
      name: 'Email',
      icon: Mail,
      href: 'mailto:davivinicius1710@gmail.com',
      color: 'hover:text-red-500',
    },
  ];

  // 🔍 CODE REVIEW #15 — Validação de formulário manual sem biblioteca adequada
  // A lógica de validação foi implementada manualmente com condicionais. Para
  // formulários simples isso pode ser aceitável, mas a função `validateForm`
  // não tem cobertura de todos os edge cases (ex: email com espaços no meio,
  // nome com apenas espaços passando no `.trim()` mas com caracteres inválidos).
  // Além disso, a regex de email usada é simples e não cobre todos os formatos
  // válidos do RFC 5322.
  //
  // ✅ Sugestão: usar uma biblioteca de validação como `zod` + `react-hook-form`,
  // que integra com shadcn/ui e oferece:
  // - Schemas de validação reutilizáveis e tipados
  // - Mensagens de erro declarativas
  // - Validação em tempo real e no submit
  // - Muito menos código boilerplate

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = t('contact.errors.nameReq');
    }

    if (!formData.email.trim()) {
      newErrors.email = t('contact.errors.emailReq');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t('contact.errors.emailInv');
    }

    if (!formData.message.trim()) {
      newErrors.message = t('contact.errors.msgReq');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  // 🔍 CODE REVIEW #16 — Formulário salva dados no localStorage em vez de enviar para API
  // O submit do formulário simula um envio com `setTimeout` e armazena os dados
  // no `localStorage`. Isso é problemático por duas razões:
  //
  // 1. FUNCIONAL: O portfólio é um canal de contato real. As mensagens enviadas
  //    ficam presas no navegador do próprio visitante e NUNCA chegam ao dono do
  //    portfólio. Isso significa que nenhum contato será recebido de fato.
  //
  // 2. SEGURANÇA/PRIVACIDADE: Dados de contato de terceiros (nome, email, mensagem)
  //    não deveriam ser gravados no localStorage — é um armazenamento não seguro,
  //    acessível por qualquer script da página.
  //
  // ✅ Sugestão: integrar com um serviço de envio de emails como:
  // - EmailJS (gratuito, fácil integração com React)
  // - Formspree (formulário como serviço, sem backend necessário)
  // - Resend (API moderna de envio de email)
  //
  // 🔍 CODE REVIEW #17 — Ícone `CheckCircle` usado como spinner de loading
  // O ícone `CheckCircle` com `animate-spin` está sendo usado para indicar
  // carregamento, o que é semanticamente incorreto. `CheckCircle` representa
  // conclusão/sucesso, não carregamento. Isso pode confundir o usuário.
  //
  // ✅ Sugestão: usar o ícone `Loader2` do lucide-react (que é um círculo
  // com abertura, visualmente adequado para girar) com `animate-spin`.

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: t('contact.errors.valTitle'),
        description: t('contact.errors.valDesc'),
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    // ⚠️ Simulação de envio — não envia email de fato. Ver CODE REVIEW #16.
    setTimeout(() => {
      const submissions = JSON.parse(localStorage.getItem('contactSubmissions') || '[]');
      submissions.push({
        ...formData,
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem('contactSubmissions', JSON.stringify(submissions));

      toast({
        title: t('contact.success.title'),
        description: t('contact.success.desc'),
      });

      setFormData({ name: '', email: '', message: '' });
      setIsSubmitting(false);
    }, 1500);
  };

  return (
    <>
      <Helmet>
        <title>{t('contact.metaTitle')}</title>
        <meta name="description" content={t('contact.metaDesc')} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />

        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
                {t('contact.title')}
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                {t('contact.subtitle')}
              </p>
            </motion.div>

            <div className="max-w-5xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                >
                  <div className="bg-card border border-border rounded-2xl p-8">
                    <h2 className="text-2xl font-bold text-foreground mb-6">
                      {t('contact.formTitle')}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-foreground">
                          {t('contact.nameLabel')}
                        </Label>
                        <Input
                          id="name"
                          name="name"
                          type="text"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder={t('contact.namePlaceholder')}
                          className={`bg-background border-border text-foreground placeholder:text-muted-foreground ${
                            errors.name ? 'border-red-500' : ''
                          }`}
                        />
                        {errors.name && (
                          <p className="text-sm text-red-500">{errors.name}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-foreground">
                          {t('contact.emailLabel')}
                        </Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder={t('contact.emailPlaceholder')}
                          className={`bg-background border-border text-foreground placeholder:text-muted-foreground ${
                            errors.email ? 'border-red-500' : ''
                          }`}
                        />
                        {errors.email && (
                          <p className="text-sm text-red-500">{errors.email}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="message" className="text-foreground">
                          {t('contact.messageLabel')}
                        </Label>
                        <Textarea
                          id="message"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          placeholder={t('contact.messagePlaceholder')}
                          rows={6}
                          className={`bg-background border-border text-foreground placeholder:text-muted-foreground resize-none ${
                            errors.message ? 'border-red-500' : ''
                          }`}
                        />
                        {errors.message && (
                          <p className="text-sm text-red-500">{errors.message}</p>
                        )}
                      </div>

                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-6"
                      >
                        {isSubmitting ? (
                          <>
                            {/* ⚠️ CheckCircle não é semanticamente correto para loading.
                                Ver CODE REVIEW #17. Usar <Loader2 className="animate-spin" /> */}
                            <CheckCircle className="w-5 h-5 mr-2 animate-spin" />
                            {t('contact.sending')}
                          </>
                        ) : (
                          <>
                            <Send className="w-5 h-5 mr-2" />
                            {t('contact.send')}
                          </>
                        )}
                      </Button>
                    </form>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="space-y-8"
                >
                  <div className="bg-card border border-border rounded-2xl p-8">
                    <h2 className="text-2xl font-bold text-foreground mb-6">
                      {t('contact.connectTitle')}
                    </h2>
                    <div className="grid grid-cols-2 gap-4">
                      {socialLinks.map((social) => {
                        const Icon = social.icon;
                        return (
                          <a
                            key={social.name}
                            href={social.href}
                            {...(social.href.startsWith('mailto:') ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                            className={`flex flex-col items-center justify-center p-6 bg-background border border-border rounded-xl hover:border-primary transition-all group ${social.color}`}
                          >
                            <Icon className="w-8 h-8 mb-3 text-foreground group-hover:scale-110 transition-transform" />
                            <span className="text-sm font-medium text-foreground">
                              {social.name}
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-card border border-border rounded-2xl p-8">
                    <h2 className="text-2xl font-bold text-foreground mb-4">
                      {t('contact.collabTitle')}
                    </h2>
                    <p className="text-foreground leading-relaxed mb-4">
                      {t('contact.collabP1')}
                    </p>
                    <p className="text-foreground leading-relaxed">
                      {t('contact.collabP2')}
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default ContactPage;
