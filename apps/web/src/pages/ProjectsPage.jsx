import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Calendar, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { useLanguage } from '@/context/LanguageContext.jsx';

const ProjectsPage = () => {
  const { t } = useLanguage();

  // 🔍 CODE REVIEW #25 — Projetos sem links reais (botão de Source Code não funciona)
  // O array `projects` não possui campos `githubUrl` ou `liveUrl`. Os botões
  // "Source Code" que aparecem no card de cada projeto não têm um `href`
  // associado — ao clicar, nada acontece. Isso prejudica diretamente o objetivo
  // principal de um portfólio: mostrar o trabalho do desenvolvedor com links
  // verificáveis para os repositórios.
  //
  // ✅ Sugestão: adicionar campos `githubUrl` e `liveUrl` em cada projeto
  // (diretamente aqui ou no translations.json) e usá-los nos botões:
  // <Button asChild>
  //   <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
  //     <Github className="w-4 h-4 mr-2" />
  //     {t('projects.sourceCode')}
  //   </a>
  // </Button>

  const projects = [
    {
      id: 1,
      title: t('projects.items.p1.title'),
      description: t('projects.items.p1.description'),
      date: t('projects.items.p1.date'),
      technologies: t('projects.items.p1.technologies'),
      color: 'from-cyan-500 to-blue-500',
      // githubUrl: 'https://github.com/...',  // ⚠️ Campo ausente
    },
    {
      id: 2,
      title: t('projects.items.p2.title'),
      description: t('projects.items.p2.description'),
      date: t('projects.items.p2.date'),
      technologies: t('projects.items.p2.technologies'),
      color: 'from-emerald-500 to-teal-500',
      // githubUrl: 'https://github.com/...',  // ⚠️ Campo ausente
    },
    {
      id: 3,
      title: t('projects.items.p3.title'),
      description: t('projects.items.p3.description'),
      date: t('projects.items.p3.date'),
      technologies: t('projects.items.p3.technologies'),
      color: 'from-purple-500 to-pink-500',
      // githubUrl: 'https://github.com/...',  // ⚠️ Campo ausente
    },
  ];

  return (
    <>
      <Helmet>
        <title>{t('projects.metaTitle')}</title>
        <meta name="description" content={t('projects.metaDesc')} />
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
                {t('projects.title')}
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                {t('projects.subtitle')}
              </p>
            </motion.div>

            <div className="max-w-5xl mx-auto">
              <div className="relative">
                <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-secondary to-primary hidden md:block"></div>

                <div className="space-y-12">
                  {projects.map((project, index) => (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      className="relative"
                    >
                      <div className="absolute left-6 top-6 w-5 h-5 rounded-full bg-gradient-to-br from-primary to-secondary border-4 border-background hidden md:block z-10"></div>

                      <div className="md:ml-20 bg-card border border-border rounded-2xl overflow-hidden hover:border-primary transition-all group">
                        <div className={`h-2 bg-gradient-to-r ${project.color}`}></div>
                        <div className="p-8">
                          <div className="flex items-center space-x-2 mb-4">
                            <Calendar className="w-4 h-4 text-primary" />
                            <span className="text-sm font-semibold text-primary">
                              {project.date}
                            </span>
                          </div>

                          <h3 className="text-2xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                            {project.title}
                          </h3>

                          <p className="text-foreground leading-relaxed mb-6">
                            {project.description}
                          </p>

                          {/* 🔍 CODE REVIEW #26 — Guard desnecessário: `Array.isArray()` num dado sempre array
                              A verificação `Array.isArray(project.technologies)` foi adicionada
                              presumivelmente porque `t()` pode retornar a chave de tradução como
                              string quando não encontrada. Isso é um sintoma do problema real:
                              a função `t()` não tem tipo de retorno garantido e silencia erros de
                              chave ausente retornando a string do path.
                              
                              ✅ Sugestão: melhorar a robustez da função `t()` no LanguageContext,
                              adicionando um segundo parâmetro de tipo esperado ou usando TypeScript
                              para garantir que `t('projects.items.p1.technologies')` sempre retorne
                              `string[]`. A verificação de tipo em runtime é um sintoma de tipagem fraca. */}
                          <div className="flex flex-wrap gap-2 mb-6">
                            {Array.isArray(project.technologies) && project.technologies.map((tech) => (
                              <span
                                key={tech}
                                className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full border border-primary/20"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>

                          <div className="flex flex-wrap gap-3">
                            {/* ⚠️ Botão sem href/link real — ver CODE REVIEW #25 */}
                            <Button
                              variant="outline"
                              className="border-primary text-primary hover:bg-primary hover:text-white"
                            >
                              <Github className="w-4 h-4 mr-2" />
                              {t('projects.sourceCode')}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default ProjectsPage;
