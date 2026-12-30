import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { startLogin } from "@/const";
import { ArrowLeft, ArrowRight, Building2, LockKeyhole, ShieldCheck } from "lucide-react";
import { Link } from "wouter";

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`entry-brand ${compact ? "compact" : ""}`}>
      <span className="ft-mark">FT</span>
      <span>
        <strong>Future Technologies</strong>
        <small>FUTURE TECH BRASIL</small>
      </span>
    </div>
  );
}

export function LandingPage() {
  const auth = useAuth();
  return (
    <main className="entry-page landing-page">
      <header className="entry-header">
        <Brand compact />
        <span className="entry-restricted"><LockKeyhole size={14} /> Área de acesso interno</span>
      </header>
      <section className="landing-hero">
        <div className="landing-copy">
          <div className="entry-kicker">FUTURE TECHNOLOGIES BRASIL</div>
          <h1>Gestão e implantação de soluções digitais.</h1>
          <p>
            Um espaço interno para organizar os sistemas, plataformas, sites e aplicações da empresa,
            acompanhar implantações e centralizar o suporte aos clientes.
          </p>
          <Link className="entry-primary-link" href={auth.user ? "/seguranca" : "/login"}>
            Acessar o Painel Interno <ArrowRight size={17} />
          </Link>
          <div className="landing-access-note">
            <ShieldCheck size={16} /> Acesso restrito; os dados de gestão exigem autenticação.
          </div>
        </div>
        <aside className="company-brief">
          <div className="brief-icon"><Building2 size={22} /></div>
          <div className="entry-kicker">SOBRE A EMPRESA</div>
          <h2>Future Technologies Brasil</h2>
          <p>Desenvolvimento e implantação de sistemas de gestão, plataformas, sites e aplicativos.</p>
          <div className="brief-rule" />
          <span className="brief-label">PORTAL CORPORATIVO</span>
          <span className="brief-value">Catálogo · Implantações · Suporte</span>
        </aside>
      </section>
      <footer className="entry-footer">
        <Brand compact />
        <span>Uso interno da Future Technologies</span>
      </footer>
    </main>
  );
}

export function LoginPage() {
  const auth = useAuth();
  return (
    <main className="entry-page auth-page">
      <header className="entry-header">
        <Link className="entry-back" href="/"><ArrowLeft size={16} /> Página inicial</Link>
        <span className="entry-restricted"><LockKeyhole size={14} /> Acesso restrito</span>
      </header>
      <section className="auth-card">
        <Brand />
        <div className="entry-kicker">PAINEL INTERNO</div>
        <h1>Identifique-se para continuar</h1>
        <p className="auth-intro">O painel é exclusivo para contas individuais autorizadas da Future Technologies.</p>
        <label className="entry-field">
          <span>Login ou e-mail</span>
          <input type="text" placeholder="Login próprio ainda não configurado" disabled />
        </label>
        <label className="entry-field">
          <span>Senha</span>
          <input type="password" placeholder="Método de acesso em definição" disabled />
        </label>
        <div className="entry-hint">
          Login e senha próprios ainda não estão ativos. Não informe sua senha nesta tela; por enquanto,
          o acesso real usa a autenticação Manus já configurada.
        </div>
        {auth.error && <p className="entry-error">Não foi possível confirmar a sessão. Tente entrar novamente.</p>}
        {auth.user ? (
          <Link className="entry-primary-link full" href="/seguranca">
            Continuar para a etapa de segurança <ArrowRight size={17} />
          </Link>
        ) : (
          <Button className="entry-primary-button" onClick={() => startLogin("manus")}>
            Entrar com conta Manus <ArrowRight size={17} />
          </Button>
        )}
        <Link className="entry-secondary-link" href="/seguranca">
          Visualizar a próxima etapa do fluxo
        </Link>
        <p className="auth-security-note">
          As operações do Portal também são verificadas no servidor. Nenhuma conta compartilhada ou cadastro público é criado.
        </p>
      </section>
    </main>
  );
}

export function SecurityStepPage() {
  const auth = useAuth();
  if (auth.loading) {
    return <main className="entry-page auth-page"><div className="auth-card"><Brand /><p>Verificando a sessão...</p></div></main>;
  }
  return (
    <main className="entry-page auth-page">
      <header className="entry-header">
        <Link className="entry-back" href="/login"><ArrowLeft size={16} /> Voltar ao acesso</Link>
        <span className="entry-restricted"><ShieldCheck size={14} /> Etapa adicional</span>
      </header>
      <section className="auth-card security-card">
        <Brand />
        <div className="security-symbol"><ShieldCheck size={28} /></div>
        <div className="entry-kicker">VERIFICAÇÃO ADICIONAL</div>
        <h1>Proteção em duas etapas</h1>
        {auth.user ? (
          <p className="auth-intro">A autenticação Manus foi confirmada para esta sessão.</p>
        ) : (
          <p className="auth-intro">Esta é a etapa que virá após o login da conta autorizada.</p>
        )}
        <div className="security-pending">
          <strong>Método ainda não definido</strong>
          <span>Esta tela é somente a estrutura visual. Não solicita nem valida código, chave, biometria ou outra prova adicional.</span>
        </div>
        <div className="entry-hint warning-hint">
          O segundo fator real ainda não está ativo. A proteção atual dos dados continua sendo a autenticação Manus e a autorização no servidor.
        </div>
        {auth.user ? (
          <Link className="entry-primary-link full" href="/dashboard">
            Continuar com a proteção atual <ArrowRight size={17} />
          </Link>
        ) : (
          <Link className="entry-primary-link full" href="/login">
            Ir para o login <ArrowRight size={17} />
          </Link>
        )}
        <Link className="entry-secondary-link" href="/">Voltar à página inicial</Link>
      </section>
    </main>
  );
}
