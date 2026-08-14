import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Política de Privacidade | Party Hug" };

export default function PrivacyPage() {
  return <main className="legal-page"><Link href="/">← Voltar</Link><h1>Política de Privacidade</h1><p>Os dados informados no cadastro são utilizados para identificar o responsável, criar e proteger o acesso do estabelecimento e viabilizar a operação da plataforma.</p><p>Esta versão apresenta as informações essenciais do ambiente em desenvolvimento. A política jurídica definitiva deve ser publicada antes da operação comercial.</p></main>;
}
