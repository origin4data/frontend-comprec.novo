'use client';

import {
  Shield,
  FileText,
  Database,
  Share2,
  ExternalLink,
  UserCheck,
  Mail,
  Phone,
} from 'lucide-react';
import { FadeIn } from '@/components/MotionWrapper';
import { Section } from '@/components/ui/Section';
import { SITE_CONFIG } from '@/lib/constants';

const sections = [
  {
    icon: FileText,
    title: '1. Informações que Recolhemos',
    content: `Solicitamos informações pessoais apenas quando realmente precisamos delas para lhe fornecer um serviço. Os dados recolhidos incluem: nome completo, endereço de e-mail, número de WhatsApp e detalhes sobre o tipo de precatório ou perfil de parceria. A recolha ocorre sempre por meios justos e legais, com o seu conhecimento e consentimento.`,
  },
  {
    icon: UserCheck,
    title: '2. Uso das Informações',
    content: `As informações são utilizadas exclusivamente para: entrar em contato para responder a dúvidas; apresentar propostas de negociação e análise de precatórios; estabelecer comunicação para parcerias comerciais; e melhorar o atendimento e a experiência dos nossos usuários.`,
  },
  {
    icon: Database,
    title: '3. Armazenamento e Segurança',
    content: `Apenas retemos as informações recolhidas pelo tempo necessário para fornecer o serviço solicitado. Quando armazenamos dados, protegemo-los dentro de meios comercialmente aceitáveis para evitar perdas, roubos, acesso, divulgação, cópia, uso ou modificação não autorizados.`,
  },
  {
    icon: Share2,
    title: '4. Partilha de Dados',
    content: `Não partilhamos informações de identificação pessoal publicamente ou com terceiros, exceto quando estritamente necessário para a prestação do serviço contratado ou quando exigido por lei.`,
  },
  {
    icon: ExternalLink,
    title: '5. Links para Sites Externos',
    content: `O nosso site pode conter links para sites externos que não são operados por nós. Não temos controle sobre o conteúdo e práticas desses sites e não podemos aceitar responsabilidade pelas suas respectivas políticas de privacidade.`,
  },
  {
    icon: Shield,
    title: '6. Seus Direitos (LGPD)',
    content: `De acordo com a Lei Geral de Proteção de Dados, você tem o direito de solicitar a qualquer momento: a confirmação da existência de tratamento dos seus dados; o acesso aos seus dados pessoais; a correção de dados incompletos, inexatos ou desatualizados; e a eliminação dos dados fornecidos.`,
  },
];

export function PrivacyContent() {
  return (
    <div className="min-h-dvh flex flex-col">
      {/* Header */}
      <Section first variant="dark" spacing="compact" glow container={false}>
        <div className="max-w-3xl mx-auto px-5 sm:px-8 relative z-10 text-center">
          <FadeIn>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 backdrop-blur-md mb-5">
              <Shield className="w-8 h-8 text-comprec-400" />
            </div>
            <h1 className="font-display text-3xl sm:text-5xl text-white mb-3">
              Política de Privacidade
            </h1>
            <p className="text-white/50 text-lg">
              Transparência e segurança com os seus dados.
            </p>
          </FadeIn>
        </div>
      </Section>

      {/* Content */}
      <section className="pb-20 px-5 sm:px-8 relative z-20 -mt-10 sm:-mt-14">
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-10 lg:p-12">
          <FadeIn>
            <p className="text-base text-gray-600 leading-relaxed mb-8">
              A sua privacidade é importante para nós. É política da{' '}
              <strong className="text-gray-900">Comprec</strong> respeitar a sua
              privacidade em relação a qualquer informação que possamos recolher no
              nosso site.
            </p>
          </FadeIn>

          <div className="space-y-8">
            {sections.map(({ icon: Icon, title, content }, i) => (
              <FadeIn key={title} delay={i * 0.05}>
                <div className="pt-6 border-t border-gray-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-comprec-50 p-2 rounded-lg">
                      <Icon className="w-5 h-5 text-comprec-600" />
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                      {title}
                    </h2>
                  </div>
                  <p className="text-gray-600 leading-relaxed text-sm">
                    {content}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>

          {/* Contact Box */}
          <FadeIn delay={0.3}>
            <div className="mt-10 p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-3">
                Ficou com alguma dúvida?
              </h3>
              <p className="text-gray-500 text-sm mb-5 leading-relaxed">
                Entre em contato através dos nossos canais oficiais para exercer
                seus direitos previstos na LGPD.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="flex items-center gap-2.5 text-comprec-600 hover:text-comprec-700 transition-colors font-medium text-sm"
                >
                  <div className="bg-comprec-50 p-2 rounded-full">
                    <Mail className="w-4 h-4" />
                  </div>
                  {SITE_CONFIG.email}
                </a>
                <a
                  href={`https://wa.me/${SITE_CONFIG.phoneClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-comprec-600 hover:text-comprec-700 transition-colors font-medium text-sm"
                >
                  <div className="bg-comprec-50 p-2 rounded-full">
                    <Phone className="w-4 h-4" />
                  </div>
                  {SITE_CONFIG.phone}
                </a>
              </div>
            </div>
          </FadeIn>

          <p className="text-xs text-gray-300 pt-8 text-center">
            Esta política é efetiva a partir de Março de 2026.
          </p>
        </div>
      </section>
    </div>
  );
}
