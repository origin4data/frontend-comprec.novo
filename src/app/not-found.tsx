import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-5 pt-28 text-center">
      <div className="font-display text-8xl text-comprec-400/20 mb-4">404</div>
      <h1 className="font-display text-2xl sm:text-3xl text-gray-900 mb-3">
        Página não encontrada
      </h1>
      <p className="text-gray-500 mb-8 max-w-md">
        A página que você procura não existe ou foi movida. Volte para a página
        inicial.
      </p>
      <Link href="/" className="btn-primary">
        Voltar ao Início
      </Link>
    </div>
  );
}
