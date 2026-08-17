import type { Metadata } from "next";
import { BrandLogo } from "@/components/brand-logo";
import { APP_ROUTES } from "@/routes/app-routes";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Party Hug | Gestão simples para eventos inesquecíveis",
  description: "Venda, opere e acompanhe seus eventos em uma única plataforma. Cadastre seu estabelecimento no Party Hug.",
  keywords: ["gestão de eventos", "venda em eventos", "balada", "festas", "Party Hug"],
  openGraph: { title: "Party Hug para estabelecimentos", description: "Tecnologia para vender mais e operar melhor seus eventos.", type: "website", locale: "pt_BR" },
};

const benefits = [
  ["01", "Venda sem atrito", "Produtos, ingressos e consumo organizados em uma operação mais fluida."],
  ["02", "Decida com dados", "Acompanhe vendas, movimentações e resultados enquanto o evento acontece."],
  ["03", "Tudo no mesmo ritmo", "Equipe, eventos, cartões e relatórios conectados em um só lugar."],
];

export default function LandingPage() {
  return <main className="landing">
    <header className="landing-header">
      <Link href="#inicio" aria-label="Party Hug — início"><BrandLogo compact /></Link>
      <nav aria-label="Navegação principal"><a href="#como-funciona">Como funciona</a><a href="#beneficios">Benefícios</a><Link href={APP_ROUTES.login}>Entrar</Link></nav>
      <Link className="landing-button landing-button--small" href={APP_ROUTES.register}>Cadastre sua balada</Link>
    </header>

    <section className="landing-hero" id="inicio" aria-labelledby="hero-title">
      <div className="landing-hero__copy">
        <p className="landing-kicker">Seu evento. Seu público. Seu momento.</p>
        <h1 id="hero-title">Sua festa merece uma operação <em>inesquecível. </em></h1>
        <p>Do primeiro ingresso ao último pedido, o Party Hug reúne a gestão da sua casa em uma experiência rápida, clara e feita para vender mais.</p>
        <div className="landing-actions"><Link className="landing-button" href={APP_ROUTES.register}>Cadastre sua balada <span aria-hidden="true">↗</span></Link><a href="#como-funciona">Descubra como funciona</a></div>
        <div className="landing-proof" aria-label="Diferenciais"><span>Operação centralizada</span><span>Dados em tempo real</span><span>Feito para eventos</span></div>
      </div>
      <div className="landing-visual" aria-label="Visão geral da plataforma Party Hug">
        <div className="landing-orbit" aria-hidden="true"><span>+24%</span><small>mais agilidade</small></div>
        <div className="landing-dashboard"><div className="landing-dashboard__top"><span></span><span></span><span></span></div><p>Evento acontecendo agora</p><h2>NOITE NEON</h2><div className="landing-chart"><i></i><i></i><i></i><i></i><i></i><i></i></div><div className="landing-metrics"><span><small>Vendas</small><strong>R$ 48.290</strong></span><span><small>Pedidos</small><strong>1.284</strong></span></div></div>
      </div>
    </section>

    <section className="landing-section" id="beneficios"><p className="landing-kicker">Por que Party Hug?</p><h2>Menos complicação.<br />Mais festa.</h2><div className="landing-benefits">{benefits.map(([number, title, copy]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></section>
    <section className="landing-how" id="como-funciona"><div><p className="landing-kicker">Simples desde o começo</p><h2>Da sua casa para a plataforma em três passos.</h2></div><ol><li><strong>Cadastre seu estabelecimento</strong><span>Conte o básico sobre sua operação e crie seu acesso.</span></li><li><strong>Configure seu evento</strong><span>Adicione produtos, equipe e a experiência que deseja oferecer.</span></li><li><strong>Abra as portas</strong><span>Venda e acompanhe tudo pelo painel Party Hug.</span></li></ol></section>
    <section className="landing-final"><p className="landing-kicker">A próxima grande noite começa aqui</p><h2>Pronto para abraçar uma nova forma de fazer eventos?</h2><Link className="landing-button landing-button--dark" href={APP_ROUTES.register}>Quero cadastrar meu estabelecimento <span aria-hidden="true">→</span></Link></section>
    <footer className="landing-footer"><BrandLogo compact /><p>© 2026 Party Hug. Eventos melhores aproximam pessoas.</p><div><a href="/termos">Termos</a><a href="/privacidade">Privacidade</a></div></footer>
  </main>;
}
