'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Send, CheckCircle, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { trackLead } from '@/lib/analytics';

const schemaContato = z.object({
  nome: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres.'),
  email: z.string().email('Por favor, insira um e-mail válido.'),
  whatsapp: z.string().refine((val) => {
    const nums = val.replace(/\D/g, '');
    return nums.length === 10 || nums.length === 11;
  }, 'WhatsApp inválido. Inclua o DDD.'),
  tipo: z.string().optional(),
  consent: z.boolean().refine((v) => v === true, {
    message: 'É necessário aceitar a Política de Privacidade.',
  }),
});

type FormValues = z.infer<typeof schemaContato>;

interface ContactFormProps {
  variant?: 'default' | 'modal' | 'compact';
  showTipo?: boolean;
  onSuccess?: () => void;
  className?: string;
  extraPayload?: Record<string, string>;
}

function formatWhatsApp(value: string): string {
  let clean = value.replace(/\D/g, '').substring(0, 11);
  if (clean.length > 2) clean = `(${clean.substring(0, 2)}) ${clean.substring(2)}`;
  if (clean.length > 10) clean = `${clean.substring(0, 10)}-${clean.substring(10)}`;
  else if (clean.length > 9) clean = `${clean.substring(0, 9)}-${clean.substring(9)}`;
  return clean;
}

export function ContactForm({
  variant = 'default',
  showTipo = true,
  onSuccess,
  className = '',
  extraPayload,
}: ContactFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schemaContato),
    defaultValues: { nome: '', email: '', whatsapp: '', tipo: '', consent: false },
  });

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, ...extraPayload }),
      });
      if (!response.ok) {
        const info = await response.json().catch(() => null);
        throw new Error(info?.error ?? 'Falha');
      }
      trackLead('contato', { tipo: data.tipo || undefined });
      setShowSuccess(true);
      reset();
      onSuccess?.();
    } catch (err) {
      alert(
        err instanceof Error && err.message !== 'Falha'
          ? `${err.message} Tente novamente.`
          : 'Erro ao enviar. Tente novamente.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (showSuccess) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <CheckCircle className="w-7 h-7 text-comprec-400 mx-auto mb-4" strokeWidth={1.5} />
        <h3 className="text-xl font-display font-bold text-gray-900 mb-2">
          Solicitação Enviada!
        </h3>
        <p className="text-sm text-gray-600 mb-6 leading-relaxed max-w-xs mx-auto">
          Recebemos seu contato com sucesso. Nossa equipe retornará o mais breve possível.
        </p>
        <button
          onClick={() => setShowSuccess(false)}
          className="btn-primary w-full max-w-xs"
        >
          Enviar outro
        </button>
      </div>
    );
  }

  const isCompact = variant === 'compact' || variant === 'modal';

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`space-y-${isCompact ? '4' : '5'} ${className}`}
    >
      {/* Nome */}
      <div>
        <label htmlFor="cf-nome" className="block text-sm font-semibold text-gray-700 mb-1.5">
          Nome completo <span className="text-comprec-400">*</span>
        </label>
        <input
          id="cf-nome"
          {...register('nome')}
          disabled={isLoading}
          placeholder="Seu nome"
          className="input-field"
          aria-invalid={errors.nome ? true : undefined}
          aria-describedby={errors.nome ? 'cf-nome-err' : undefined}
        />
        {errors.nome && (
          <p id="cf-nome-err" className="mt-1 text-xs text-red-500">{errors.nome.message}</p>
        )}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="cf-email" className="block text-sm font-semibold text-gray-700 mb-1.5">
          E-mail <span className="text-comprec-400">*</span>
        </label>
        <input
          id="cf-email"
          type="email"
          {...register('email')}
          disabled={isLoading}
          placeholder="email@exemplo.com"
          className="input-field"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'cf-email-err' : undefined}
        />
        {errors.email && (
          <p id="cf-email-err" className="mt-1 text-xs text-red-500">{errors.email.message}</p>
        )}
      </div>

      {/* WhatsApp */}
      <div>
        <label htmlFor="cf-whatsapp" className="block text-sm font-semibold text-gray-700 mb-1.5">
          WhatsApp <span className="text-comprec-400">*</span>
        </label>
        <input
          id="cf-whatsapp"
          type="tel"
          {...register('whatsapp')}
          disabled={isLoading}
          placeholder="(00) 00000-0000"
          onChange={(e) => {
            const formatted = formatWhatsApp(e.target.value);
            setValue('whatsapp', formatted, { shouldValidate: true });
          }}
          className="input-field"
          aria-invalid={errors.whatsapp ? true : undefined}
          aria-describedby={errors.whatsapp ? 'cf-whatsapp-err' : undefined}
        />
        {errors.whatsapp && (
          <p id="cf-whatsapp-err" className="mt-1 text-xs text-red-500">{errors.whatsapp.message}</p>
        )}
      </div>

      {/* Tipo de Precatório */}
      {showTipo && (
        <div>
          <label htmlFor="cf-tipo" className="block text-sm font-semibold text-gray-700 mb-1.5">
            Tipo de Precatório
          </label>
          <select id="cf-tipo" {...register('tipo')} disabled={isLoading} className="input-field">
            <option value="" disabled>
              Selecione uma opção
            </option>
            <option value="FEDERAL">Federal</option>
            <option value="ESTADUAL">Estadual</option>
            <option value="MUNICIPAL">Municipal</option>
            <option value="NAO_SEI">Não sei informar</option>
          </select>
        </div>
      )}

      {/* Consentimento LGPD */}
      <div>
        <label htmlFor="cf-consent" className="flex items-start gap-2.5 text-xs text-gray-500 cursor-pointer">
          <input
            id="cf-consent"
            type="checkbox"
            {...register('consent')}
            disabled={isLoading}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-comprec-500 focus:ring-comprec-400"
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? 'cf-consent-err' : undefined}
          />
          <span>
            Li e concordo com a{' '}
            <a href="/privacidade" target="_blank" rel="noopener noreferrer" className="text-comprec-500 underline hover:text-comprec-600">
              Política de Privacidade
            </a>{' '}
            e autorizo o contato.
          </span>
        </label>
        {errors.consent && (
          <p id="cf-consent-err" className="mt-1 text-xs text-red-500">{errors.consent.message}</p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="btn-primary w-full !py-4 !text-base mt-2"
      >
        {isLoading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Send className="w-4 h-4" />
        )}
        {isLoading ? 'Enviando...' : 'Enviar Consulta'}
      </button>
    </form>
  );
}

/* ─── Modal wrapper ─── */
export function ContactModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-2xl p-6 sm:p-8 w-full max-w-md relative shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition-colors bg-gray-100 rounded-full p-1.5"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display text-2xl font-bold text-gray-900 mb-1">
              Fale Conosco
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Preencha os dados e entraremos em contato.
            </p>
            <ContactForm variant="modal" onSuccess={onClose} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
