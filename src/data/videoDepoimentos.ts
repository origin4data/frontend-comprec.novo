import type { LucideIcon } from 'lucide-react';
import { MapPin, Scale, BadgeCheck, Clock, Zap, HeartHandshake } from 'lucide-react';

export interface VideoDepoimento {
  arquivo: string; // dentro de /public/depoimentos
  poster: string;
  nome: string;
  consultor: string;
  papel?: string; // ex.: "Advogado"
  local?: string; // ex.: "Mato Grosso"
  quote: string; // frase de impacto p/ quem escaneia
  foco: string; // rótulo curto do benefício
  focoIcone: LucideIcon;
}

export interface GrupoDepoimento {
  id: string;
  etiqueta: string;
  titulo: string;
  descricao: string;
  itens: VideoDepoimento[];
}

export const gruposDepoimentos: GrupoDepoimento[] = [
  {
    id: 'confianca',
    etiqueta: 'Confiança & Transparência',
    titulo: 'A distância não é obstáculo. A desconfiança, a gente desfaz.',
    descricao:
      'Clientes e advogados de outros estados contam por que passaram a confiar de olhos fechados — com valor integral e sem surpresas na conta.',
    itens: [
      {
        arquivo: 'depoimento2.mp4',
        poster: '/depoimentos/depoimento2-poster.jpg',
        nome: 'Sandro',
        consultor: 'Guilherme Martins',
        local: 'Rio Grande do Sul',
        quote: 'Desconfiei por serem de outro estado. Hoje eu digo: podem confiar de olhos fechados.',
        foco: 'Quebra de objeção',
        focoIcone: MapPin,
      },
      {
        arquivo: 'depoimento3.mp4',
        poster: '/depoimentos/depoimento3-poster.jpg',
        nome: 'Kennedy Dias',
        consultor: 'Miguel',
        papel: 'Advogado',
        local: 'Mato Grosso',
        quote: 'Meu cliente recebeu o valor integral prometido — sem descontos ocultos.',
        foco: 'Validado por advogado',
        focoIcone: Scale,
      },
      {
        arquivo: 'depoimento5.mp4',
        poster: '/depoimentos/depoimento5-poster.jpg',
        nome: 'Cliente Comprec',
        consultor: 'Pablo',
        local: 'Mato Grosso',
        quote: 'Vendi, recebi e atesto: é uma empresa séria, de total confiança.',
        foco: 'Prova de recebimento',
        focoIcone: BadgeCheck,
      },
    ],
  },
  {
    id: 'agilidade',
    etiqueta: 'Agilidade no Pagamento',
    titulo: 'Negociou, recebeu — muitas vezes na mesma hora.',
    descricao:
      'Da primeira conversa ao dinheiro na conta em tempo recorde, com atenção e suporte humano em cada etapa do processo.',
    itens: [
      {
        arquivo: 'depoimento1.mp4',
        poster: '/depoimentos/depoimento1-poster.jpg',
        nome: 'Débora',
        consultor: 'Luís Gustavo',
        quote: 'Foi tudo muito rápido — quando vi, o pagamento já tinha caído na conta.',
        foco: 'Resolução rápida',
        focoIcone: Clock,
      },
      {
        arquivo: 'depoimento6.mp4',
        poster: '/depoimentos/depoimento6-poster.jpg',
        nome: 'Cliente Comprec',
        consultor: 'Lorran',
        quote: 'Já negociei e caiu na hora. O dinheiro entrou na conta na mesma hora.',
        foco: 'Pagamento imediato',
        focoIcone: Zap,
      },
      {
        arquivo: 'depoimento4.mp4',
        poster: '/depoimentos/depoimento4-poster.jpg',
        nome: 'Paulo Roberto',
        consultor: 'Lorran Marinho',
        quote: 'Atenção, suporte e rapidez. Indico pela tranquilidade do início ao fim.',
        foco: 'Suporte humanizado',
        focoIcone: HeartHandshake,
      },
    ],
  },
];
