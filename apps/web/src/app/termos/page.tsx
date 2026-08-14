import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Termos de Uso | Party Hug" };

export default function TermsPage() {
  return <main className="legal-page"><Link href="/">← Voltar</Link><h1>Termos de Uso</h1><p>Ao criar uma conta, o estabelecimento declara que as informações fornecidas são verdadeiras e concorda em utilizar o Party Hug de acordo com a legislação aplicável e as regras da plataforma.</p><p>Esta versão apresenta os termos essenciais do ambiente em desenvolvimento. A versão jurídica definitiva deve ser publicada antes da operação comercial.</p></main>;
}
