import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";
import CategorySettings from "@/components/CategorySettings";
import { ActiveClientsHome, ActiveDeploymentDetail, ActiveProductClients } from "@/pages/ActiveClients";
import { trpc } from "@/lib/trpc";
import {
  AlertCircle,
  Archive,
  ArrowDownToLine,
  ArrowLeft,
  Bell,
  BellOff,
  Boxes,
  Building2,
  Check,
  ChevronRight,
  CircleHelp,
  CloudUpload,
  FileText,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  Package,
  Plus,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Ticket,
  X,
} from "lucide-react";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, Route, Switch, useLocation } from "wouter";
import { toast } from "sonner";

const api = (trpc as any).portal;
const nav = [
  { href: "/dashboard", label: "Visão geral", icon: LayoutDashboard },
  { href: "/products", label: "Produtos", icon: Package },
  { href: "/customers", label: "Clientes", icon: Building2 },
  { href: "/deployments", label: "Implantações", icon: Server },
  { href: "/support", label: "Suporte", icon: Ticket },
];
const labels: Record<string, string> = {
  sistema: "Sistema",
  site: "Site",
  aplicativo: "Aplicativo",
  em_desenvolvimento: "Em desenvolvimento",
  demonstracao: "Demonstração",
  implantado: "Implantado",
  arquivado: "Arquivado",
  ativo: "Ativo",
  desativado: "Desativado",
  health_endpoint: "Health check HTTPS",
  webhook: "Webhook",
  pendente: "Configuração pendente",
  nao_configurado: "Não configurado",
  pendente_integracao: "IA aguardando integração",
  nao_iniciada: "Não iniciada",
  producao: "Produção",
  staging: "Staging",
  planejada: "Planejada",
  suspensa: "Suspensa",
  encerrada: "Encerrada",
  nao_monitorada: "Sem monitoramento",
  operando: "Operando",
  degradado: "Degradado",
  indisponivel: "Indisponível",
  manutencao: "Em manutenção",
  aberto: "Aberto",
  em_andamento: "Em andamento",
  aguardando_cliente: "Aguardando cliente",
  resolvido: "Resolvido",
  encerrado: "Encerrado",
  baixa: "Baixa",
  normal: "Normal",
  alta: "Alta",
  urgente: "Urgente",
  implantacao: "Implantação",
  comercial: "Comercial",
  catalogo: "Catálogo",
  manual: "Manual",
  video_comercial: "Vídeo comercial",
  outros: "Outros",
};
const nice = (v: any) =>
  labels[v] || (v == null || v === "" ? "—" : String(v).replaceAll("_", " "));
const errText = (e: any) =>
  e?.data?.code === "FORBIDDEN"
    ? "Sua conta não tem permissão administrativa para acessar este portal."
    : e?.message || "Não foi possível concluir a operação. Tente novamente.";

function Shell({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [loc] = useLocation();
  const [mobile, setMobile] = useState(false);
  if (auth.loading)
    return (
      <div className="auth-state">
        <LoaderCircle className="spin" />
        <span>Verificando acesso seguro…</span>
      </div>
    );
  if (!auth.user)
    return (
      <div className="auth-state">
        <div className="login-card">
          <div className="ft-mark">FT</div>
          <p className="eyebrow">FUTURE TECHNOLOGIES · PORTAL INTERNO</p>
          <h1>Acesso administrativo</h1>
          <p>
            Entre com sua conta Manus autorizada para gerenciar produtos,
            clientes e implantações.
          </p>
          {auth.error && <p className="error-line">{errText(auth.error)}</p>}
          <Button className="primary-btn" onClick={() => startLogin("manus")}>
            Entrar com Manus
          </Button>
          <span className="muted tiny">
            A autorização das operações também é validada pelo servidor.
          </span>
        </div>
      </div>
    );
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobile ? "show" : ""}`}>
        <div className="brand">
          <div className="ft-mark small">FT</div>
          <div>
            <b>Future Technologies</b>
            <small>GESTÃO DE OPERAÇÕES</small>
          </div>
          <button
            className="mobile-close"
            onClick={() => setMobile(false)}
            aria-label="Fechar navegação"
          >
            <X size={18} />
          </button>
        </div>
        <div className="side-caption">ESPAÇO DE TRABALHO</div>
        <nav>
          {nav.map(n => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setMobile(false)}
              className={`nav-link ${loc === n.href || loc.startsWith(n.href + "/") ? "active" : ""}`}
            >
              <n.icon size={18} />
              {n.label}
              {n.href === "/dashboard" && <span className="nav-dot" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <ShieldCheck size={16} />
          <span>Conexão autenticada</span>
        </div>
      </aside>
      <main className="workspace">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobile(true)}
            aria-label="Abrir navegação"
          >
            <Menu />
          </button>
          <span className="crumb">
            Portal interno <ChevronRight size={14} />{" "}
            <b>
              {nav.find(n =>
                n.href === "/" ? loc === "/" : loc.startsWith(n.href)
              )?.label || "Produto"}
            </b>
          </span>
          <div className="account">
            <span className="avatar">
              {auth.user?.name?.slice(0, 1) || "U"}
            </span>
            <span className="account-name">
              {auth.user?.name || auth.user?.email || "Conta autorizada"}
            </span>
            <button
              className="logout"
              onClick={() => auth.logout()}
              title="Sair"
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>
        <div className="page-wrap">{children}</div>
        <footer className="footnote">
          Future Technologies <span>·</span> Acesso atual via Manus OAuth <span>·</span> Segundo fator ainda não ativo
        </footer>
      </main>
    </div>
  );
}
function Head({
  kicker,
  title,
  description,
  action,
}: {
  kicker: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        <div className="eyebrow">{kicker}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
function LoadError({ q }: { q: any }) {
  if (q.isLoading)
    return (
      <div className="load-state">
        <LoaderCircle className="spin" /> Carregando dados…
      </div>
    );
  if (q.error)
    return (
      <div className="notice error">
        <AlertCircle size={18} />
        <span>{errText(q.error)}</span>
        <button onClick={() => q.refetch()}>Tentar novamente</button>
      </div>
    );
  return null;
}
function Empty({
  icon: Icon = Boxes,
  title,
  body,
  action,
}: {
  icon?: any;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon size={22} />
      </div>
      <h3>{title}</h3>
      <p>{body}</p>
      {action}
    </div>
  );
}
function SearchBox({
  value,
  onChange,
  placeholder = "Buscar",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="search-box">
      <Search size={17} />
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button onClick={() => onChange("")} aria-label="Limpar busca">
          <X size={14} />
        </button>
      )}
    </label>
  );
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section className="modal">
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={close}>
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`field ${wide ? "wide" : ""}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}
function Input({
  label,
  name,
  required = false,
  wide = false,
  initial = "",
  type = "text",
  placeholder = "",
}: {
  label: string;
  name: string;
  required?: boolean;
  wide?: boolean;
  initial?: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <Field label={label} wide={wide}>
      <input
        name={name}
        required={required}
        defaultValue={initial}
        type={type}
        placeholder={placeholder}
      />
    </Field>
  );
}
function Select({
  label,
  name,
  options,
  initial,
  required = true,
}: {
  label: string;
  name: string;
  options: string[];
  initial?: string;
  required?: boolean;
}) {
  return (
    <Field label={label}>
      <select
        name={name}
        defaultValue={initial || options[0]}
        required={required}
      >
        {options.map(o => (
          <option key={o} value={o}>
            {nice(o)}
          </option>
        ))}
      </select>
    </Field>
  );
}
function Editor({
  title,
  fields,
  initial,
  save,
  close,
}: {
  title: string;
  fields: ReactNode;
  initial?: any;
  save: (v: any) => Promise<any>;
  close: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd);
    for (const k of Object.keys(data)) if (data[k] === "") delete data[k];
    setBusy(true);
    try {
      await save(data);
      toast.success(initial ? "Alterações salvas" : "Cadastro criado");
      close();
    } catch (e) {
      toast.error(errText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal title={title} close={close}>
      <form onSubmit={submit}>
        <div className="form-grid">{fields}</div>
        <div className="form-actions">
          <Button type="button" variant="outline" onClick={close}>
            Cancelar
          </Button>
          <Button className="primary-btn" disabled={busy}>
            {busy && <LoaderCircle className="spin" size={16} />} Salvar
            cadastro
          </Button>
        </div>
      </form>
    </Modal>
  );
}
function useList(kind: string, search: string) {
  return api[kind].list.useQuery({ search: search || undefined });
}

function Dashboard() {
  const q = api.dashboard.summary.useQuery(undefined, { refetchInterval: 10000 });
  const categoryQuery = api.catalog.list.useQuery();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const d = q.data || {};
  const cards = [
    {
      name: "Produtos",
      value: d.products ?? d.productCount ?? 0,
      icon: Package,
      href: "/products",
    },
    {
      name: "Clientes",
      value: d.customers ?? d.customerCount ?? 0,
      icon: Building2,
      href: "/customers",
    },
    {
      name: "Implantações",
      value: d.deployments ?? d.deploymentCount ?? 0,
      icon: Server,
      href: "/deployments",
    },
    {
      name: "Chamados abertos",
      value: d.openTickets ?? d.openSupportTickets ?? 0,
      icon: Ticket,
      href: "/support",
    },
  ];
  return (
    <>
      <Head
        kicker="CENTRO DE OPERAÇÕES"
        title="Visão geral"
        description="Panorama do portfólio e atalhos para organizar sua operação."
      />
      <LoadError q={q} />
      {!q.isLoading && !q.error && (
        <>
          <div className="summary-strip">
            {cards.map(c => (
              <Link href={c.href} key={c.name} className="summary-item">
                <span className="summary-icon">
                  <c.icon size={19} />
                </span>
                <span className="summary-copy">
                  <span>{c.name}</span>
                  <b>{c.value}</b>
                </span>
                <ChevronRight size={16} className="summary-arrow" />
              </Link>
            ))}
          </div>
          <div className="portal-shortcuts">
            <Link href="/active-clients" className="portal-shortcut customers-shortcut">
              <span className="shortcut-icon"><Building2 size={21} /></span>
              <span className="shortcut-copy">
                <b>Clientes ativos (suporte/dados)</b>
                <small>{d.customers ?? 0} clientes ativos</small>
              </span>
              <ChevronRight size={18} />
            </Link>
            <Link href="/support" className="portal-shortcut support-shortcut">
              <span className="shortcut-icon"><Ticket size={21} /></span>
              <span className="shortcut-copy">
                <b>Suporte necessário</b>
                <small>Chamados ainda não concluídos</small>
              </span>
              {Number(d.openTickets) > 0 && <span className="support-count">{d.openTickets}</span>}
              <ChevronRight size={18} />
            </Link>
          </div>
          <section className="catalog-section">
            <div className="catalog-section-head">
              <div>
                <div className="eyebrow">CATÁLOGO DO PORTAL</div>
                <h2>Desenvolvimentos</h2>
                <p>As categorias organizam os produtos mantidos pela Future Technologies.</p>
              </div>
            </div>
            {categoryQuery.isLoading ? (
              <div className="load-state"><LoaderCircle className="spin" /> Carregando categorias…</div>
            ) : categoryQuery.error ? (
              <div className="notice error"><AlertCircle size={18} /><span>{errText(categoryQuery.error)}</span><button onClick={() => categoryQuery.refetch()}>Tentar novamente</button></div>
            ) : (
              <div className="catalog-category-grid">
                {(categoryQuery.data || []).map((category: any, index: number) => (
                  <Link href={`/products?categoryId=${category.id}`} className="catalog-category-card" key={category.id}>
                    <span className="catalog-category-index">{String(index + 1).padStart(2, "0")}</span>
                    <span className="catalog-category-icon"><Boxes size={19} /></span>
                    <b>{category.name}</b>
                    <small>{category.productCount} {category.productCount === 1 ? "produto" : "produtos"}</small>
                    <ChevronRight size={16} className="catalog-category-arrow" />
                  </Link>
                ))}
              </div>
            )}
            <div className="catalog-settings-row">
              <span className="muted tiny">Inclua, edite ou retire categorias sem apagar produtos relacionados.</span>
              <Button variant="outline" onClick={() => setSettingsOpen(true)}><Settings size={16} /> Configurações</Button>
            </div>
          </section>
          <div className="dashboard-grid">
            <section className="panel welcome-panel">
              <div className="panel-label">
                <span className="live-dot" /> PAINEL DE CONTROLE
              </div>
              <h2>Uma base organizada começa pelo primeiro cadastro.</h2>
              <p>
                Adicione os registros reais do seu portfólio. Implantações e
                chamados ficam vinculados a clientes e produtos.
              </p>
              <div className="action-row">
                <Link href="/products" className="primary-link">
                  <Plus size={17} /> Cadastrar produto
                </Link>
                <Link href="/customers" className="text-link">
                  Adicionar cliente{" "}
                  <ArrowLeft className="arrow-right" size={15} />
                </Link>
              </div>
            </section>
            <section className="panel steps-panel">
              <div className="panel-title">
                <h2>Próximas ações</h2>
                <span className="muted">Comece por aqui</span>
              </div>
              {[
                {
                  n: "01",
                  title: "Cadastre seus produtos",
                  desc: "Sistemas, sites e aplicativos",
                  href: "/products",
                  icon: Package,
                },
                {
                  n: "02",
                  title: "Registre seus clientes",
                  desc: "Organize contatos e empresas",
                  href: "/customers",
                  icon: Building2,
                },
                {
                  n: "03",
                  title: "Prepare implantações",
                  desc: "Vincule cliente, produto e ambiente",
                  href: "/deployments",
                  icon: Server,
                },
              ].map(s => (
                <Link href={s.href} className="step-row" key={s.n}>
                  <span className="step-num">{s.n}</span>
                  <s.icon size={17} />
                  <span className="step-text">
                    <b>{s.title}</b>
                    <small>{s.desc}</small>
                  </span>
                  <ChevronRight size={16} />
                </Link>
              ))}
            </section>
          </div>
          <div className="quiet-note">
            <CircleHelp size={17} />
            <span>
              Os estados de funcionamento são informados manualmente; não há
              monitoramento automático configurado.
            </span>
          </div>
          {settingsOpen && <CategorySettings onClose={() => { setSettingsOpen(false); categoryQuery.refetch(); }} />}
        </>
      )}
    </>
  );
}

const productFields = (p: any = {}, categories: any[] = []) => (
  <>
    <Input label="Nome do produto" name="name" required initial={p.name} />
    <Select
      label="Tipo"
      name="kind"
      options={["sistema", "site", "aplicativo"]}
      initial={p.kind}
    />
    <Field label="Categoria do catálogo">
      <select
        name="categoryId"
        required
        defaultValue={p.categoryId ? String(p.categoryId) : p.id ? "" : categories[0] ? String(categories[0].id) : ""}
      >
        {p.id && !p.categoryId && <option value="" disabled>Selecione uma categoria</option>}
        {categories.map(category => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
      </select>
    </Field>
    <Input
      label="Versão atual"
      name="currentVersion"
      initial={p.currentVersion}
      placeholder="Ex.: 1.0.0"
    />
    <Select
      label="Status"
      name="status"
      options={["em_desenvolvimento", "demonstracao", "implantado"]}
      initial={p.status}
    />
    <Input
      label="URL de demonstração"
      name="demoUrl"
      initial={p.demoUrl}
      type="url"
      placeholder="https://…"
    />
    <Input label="Descrição" name="description" initial={p.description} wide />
    <Select
      label="Perfil padrão de monitoramento (herdado por novas implantações)"
      name="monitoringMethod"
      options={["desativado", "health_endpoint", "webhook"]}
      initial={p.monitoringMethod || "desativado"}
    />
    <Input
      label="Endpoint HTTPS (não será testado nem ativado aqui)"
      name="monitoringEndpoint"
      initial={p.monitoringEndpoint}
      type="url"
      placeholder="https://…"
    />
    <Field label="Frequência prevista (minutos)">
      <input name="monitoringIntervalMinutes" type="number" min={5} max={1440} defaultValue={p.monitoringIntervalMinutes ?? 5} />
    </Field>
    <Field label="Falhas consecutivas para alerta">
      <input name="monitoringFailureThreshold" type="number" min={1} max={10} defaultValue={p.monitoringFailureThreshold ?? 2} />
    </Field>
    <Field label="Intervalo previsto dos lembretes (minutos)">
      <input name="alertRepeatMinutes" type="number" min={5} max={1440} defaultValue={p.alertRepeatMinutes ?? 30} />
    </Field>
    <p className="field wide monitoring-disclaimer">
      A configuração será salva para ser herdada, mas permanecerá sem monitoramento até existir integração autorizada e teste real bem-sucedido. Nenhuma chamada externa será feita.
    </p>
  </>
);
function Products() {
  const [search, setSearch] = useState("");
  const categoryId = Number(new URLSearchParams(window.location.search).get("categoryId")) || undefined;
  const categoryQuery = api.catalog.list.useQuery();
  const q = api.products.list.useQuery({ search: search || undefined, categoryId });
  const [edit, setEdit] = useState<any>(null);
  const [confirm, setConfirm] = useState<any>(null);
  const mutate = api.products.create.useMutation();
  const update = api.products.update.useMutation();
  const archive = api.products.archive.useMutation();
  const data = q.data || [];
  return (
    <>
      <Head
        kicker="PORTFÓLIO"
        title="Produtos"
        description={categoryId ? `Produtos da categoria ${categoryQuery.data?.find((category: any) => category.id === categoryId)?.name || "selecionada"}.` : "Sistemas, sites e aplicativos do seu portfólio."}
        action={
          <Button className="primary-btn" onClick={() => setEdit({ categoryId })}>
            <Plus size={17} /> Novo produto
          </Button>
        }
      />
      <div className="toolbar">
        <SearchBox
          value={search}
          onChange={setSearch}
          placeholder="Buscar produto por nome…"
        />
        <span className="result-count">
          {data.length} {data.length === 1 ? "registro" : "registros"}
        </span>
      </div>
      <LoadError q={q} />
      {!q.isLoading &&
        !q.error &&
        (data.length === 0 ? (
          <Empty
            icon={Package}
            title={
              search ? "Nenhum produto encontrado" : "Seu portfólio começa aqui"
            }
            body={
              search
                ? "Tente outro termo de busca."
                : "Cadastre um produto para organizar versões, implantações e materiais."
            }
            action={
              !search && (
                <Button className="primary-btn" onClick={() => setEdit({ categoryId })}>
                  <Plus size={16} /> Cadastrar primeiro produto
                </Button>
              )
            }
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>PRODUTO</th>
                  <th>TIPO</th>
                  <th>VERSÃO</th>
                  <th>STATUS</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((p: any) => (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/products/${p.id}`} className="cell-primary">
                        {p.name}
                      </Link>
                      <small>{p.description || "Sem descrição"}</small>
                    </td>
                    <td>{nice(p.kind)}</td>
                    <td className="mono">{p.currentVersion || "—"}</td>
                    <td>
                      <span className="status-chip">{nice(p.status)}</span>
                    </td>
                    <td className="row-actions">
                      <Link className="text-link" href={`/products/${p.id}`}>
                        Abrir
                      </Link>
                      <button
                        className="quiet-button"
                        onClick={() => setEdit(p)}
                      >
                        Editar
                      </button>
                      <button
                        className="quiet-button danger-text"
                        onClick={() => setConfirm(p)}
                      >
                        Arquivar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      {edit && (
        <Editor
          title={edit.id ? "Editar produto" : "Cadastrar produto"}
          initial={edit.id ? edit : undefined}
          fields={productFields(edit, categoryQuery.data || [])}
          close={() => setEdit(null)}
          save={async v => {
            const values = { ...v, categoryId: v.categoryId ? Number(v.categoryId) : null };
            for (const key of ["monitoringIntervalMinutes", "monitoringFailureThreshold", "alertRepeatMinutes"])
              values[key] = Number(values[key]);
            if (edit.id) await update.mutateAsync({ id: edit.id, ...values });
            else await mutate.mutateAsync(values);
            await q.refetch();
          }}
        />
      )}
      {confirm && (
        <Modal title="Arquivar produto" close={() => setConfirm(null)}>
          <p className="modal-copy">
            Arquivar <b>{confirm.name}</b>? O registro e seu histórico serão
            preservados.
          </p>
          <div className="form-actions">
            <Button variant="outline" onClick={() => setConfirm(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                try {
                  await archive.mutateAsync({ id: confirm.id });
                  toast.success("Produto arquivado");
                  setConfirm(null);
                  q.refetch();
                } catch (e) {
                  toast.error(errText(e));
                }
              }}
            >
              Arquivar produto
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Customers() {
  const [search, setSearch] = useState("");
  const q = useList("customers", search);
  const [edit, setEdit] = useState<any>(null);
  const [confirm, setConfirm] = useState<any>(null);
  const create = api.customers.create.useMutation(),
    update = api.customers.update.useMutation(),
    archive = api.customers.archive.useMutation();
  const data = q.data || [];
  const fields = (c: any = {}) => (
    <>
      <Input label="Nome do cadastro" name="name" required initial={c.name} />
      <Input label="Empresa" name="company" initial={c.company} />
      <Input
        label="Pessoa de contato"
        name="contactName"
        initial={c.contactName}
      />
      <Input label="E-mail" name="email" type="email" initial={c.email} />
      <Input label="Telefone" name="phone" type="tel" initial={c.phone} />
      <Select
        label="Status"
        name="status"
        options={["ativo"]}
        initial={c.status}
      />
      <Input label="Observações" name="notes" initial={c.notes} wide />
    </>
  );
  return (
    <>
      <Head
        kicker="RELACIONAMENTO"
        title="Clientes"
        description="Contatos e organizações relacionados às implantações."
        action={
          <Button className="primary-btn" onClick={() => setEdit({})}>
            <Plus size={17} /> Novo cliente
          </Button>
        }
      />
      <div className="toolbar">
        <SearchBox
          value={search}
          onChange={setSearch}
          placeholder="Buscar por nome, empresa ou contato…"
        />
        <span className="result-count">{data.length} registros</span>
      </div>
      <LoadError q={q} />
      {!q.isLoading &&
        !q.error &&
        (data.length === 0 ? (
          <Empty
            icon={Building2}
            title={
              search ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"
            }
            body={
              search
                ? "Tente outro termo de busca."
                : "Adicione clientes para associá-los aos produtos e implantações."
            }
            action={
              !search && (
                <Button className="primary-btn" onClick={() => setEdit({})}>
                  <Plus size={16} /> Cadastrar primeiro cliente
                </Button>
              )
            }
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>CLIENTE</th>
                  <th>CONTATO</th>
                  <th>E-MAIL</th>
                  <th>STATUS</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((c: any) => (
                  <tr key={c.id}>
                    <td>
                      <span className="cell-primary">{c.name}</span>
                      <small>{c.company || "—"}</small>
                    </td>
                    <td>{c.contactName || c.phone || "—"}</td>
                    <td>{c.email || "—"}</td>
                    <td>
                      <span className="status-chip">{nice(c.status)}</span>
                    </td>
                    <td className="row-actions">
                      <button
                        className="quiet-button"
                        onClick={() => setEdit(c)}
                      >
                        Editar
                      </button>
                      <button
                        className="quiet-button danger-text"
                        onClick={() => setConfirm(c)}
                      >
                        Arquivar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      {edit && (
        <Editor
          title={edit.id ? "Editar cliente" : "Cadastrar cliente"}
          initial={edit.id ? edit : undefined}
          fields={fields(edit)}
          close={() => setEdit(null)}
          save={async v => {
            if (edit.id) await update.mutateAsync({ id: edit.id, ...v });
            else await create.mutateAsync(v);
            await q.refetch();
          }}
        />
      )}
      {confirm && (
        <Modal title="Arquivar cliente" close={() => setConfirm(null)}>
          <p className="modal-copy">
            Arquivar <b>{confirm.name}</b>? Registros relacionados permanecem
            preservados.
          </p>
          <div className="form-actions">
            <Button variant="outline" onClick={() => setConfirm(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                try {
                  await archive.mutateAsync({ id: confirm.id });
                  toast.success("Cliente arquivado");
                  setConfirm(null);
                  q.refetch();
                } catch (e) {
                  toast.error(errText(e));
                }
              }}
            >
              Arquivar cliente
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Deployments() {
  const [search, setSearch] = useState("");
  const q = useList("deployments", search);
  const products = api.products.list.useQuery({}),
    customers = api.customers.list.useQuery({});
  const [edit, setEdit] = useState<any>(null);
  const create = api.deployments.create.useMutation(),
    update = api.deployments.update.useMutation();
  const data = q.data || [];
  const fields = (x: any = {}) => (
    <>
      <Select
        label="Produto"
        name="productId"
        options={(products.data || []).map((p: any) => String(p.id))}
        initial={x.productId ? String(x.productId) : undefined}
      />
      <Select
        label="Cliente"
        name="customerId"
        options={(customers.data || []).map((c: any) => String(c.id))}
        initial={x.customerId ? String(x.customerId) : undefined}
      />
      <Select
        label="Ambiente"
        name="environment"
        options={["producao", "demonstracao", "staging"]}
        initial={x.environment}
      />
      <Input label="URL da implantação" name="url" type="url" initial={x.url} />
      <Input
        label="Versão instalada"
        name="installedVersion"
        initial={x.installedVersion}
      />
      <Select
        label="Situação"
        name="status"
        options={["planejada", "ativa", "suspensa", "encerrada"]}
        initial={x.status}
      />
      <Select
        label="Estado operacional"
        name="operationalStatus"
        options={[
          "nao_monitorada",
          "operando",
          "degradado",
          "indisponivel",
          "manutencao",
        ]}
        initial={x.operationalStatus}
      />
      <Input label="Observações" name="notes" initial={x.notes} wide />
    </>
  );
  return (
    <>
      <Head
        kicker="AMBIENTES"
        title="Implantações"
        description="Registros de instalação por produto, cliente e ambiente."
        action={
          <Button
            className="primary-btn"
            onClick={() => setEdit({})}
            disabled={!products.data?.length || !customers.data?.length}
          >
            <Plus size={17} /> Nova implantação
          </Button>
        }
      />
      <div className="toolbar">
        <SearchBox
          value={search}
          onChange={setSearch}
          placeholder="Buscar implantação…"
        />
        <span className="result-count">{data.length} registros</span>
      </div>
      <LoadError q={q} />
      {!q.isLoading &&
        !q.error &&
        (data.length === 0 ? (
          <Empty
            icon={Server}
            title="Nenhuma implantação registrada"
            body="Implantações registram associações e endereços; criar um registro não executa um deploy."
            action={
              !products.data?.length || !customers.data?.length ? (
                <p className="muted">
                  Cadastre pelo menos um produto e um cliente primeiro.
                </p>
              ) : (
                <Button className="primary-btn" onClick={() => setEdit({})}>
                  <Plus size={16} /> Registrar implantação
                </Button>
              )
            }
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>PRODUTO / CLIENTE</th>
                  <th>AMBIENTE</th>
                  <th>VERSÃO</th>
                  <th>SITUAÇÃO</th>
                  <th>FUNCIONAMENTO</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((d: any) => (
                  <tr key={d.id}>
                    <td>
                      <span className="cell-primary">
                        {d.product?.name ||
                          d.productName ||
                          `Produto #${d.productId}`}
                      </span>
                      <small>
                        {d.customer?.name ||
                          d.customerName ||
                          `Cliente #${d.customerId}`}
                      </small>
                    </td>
                    <td>{nice(d.environment)}</td>
                    <td className="mono">{d.installedVersion || "—"}</td>
                    <td>
                      <span className="status-chip">{nice(d.status)}</span>
                    </td>
                    <td>
                      <span
                        className={`status-chip ${d.operationalStatus === "indisponivel" ? "red" : d.operationalStatus === "operando" ? "green" : ""}`}
                      >
                        {nice(d.operationalStatus)}
                      </span>
                      <small>
                        {d.monitoringStatus
                          ? `Monitoramento: ${nice(d.monitoringStatus)} · perfil herdado`
                          : "Monitoramento não configurado"}
                      </small>
                      <small>
                        {d.lastCheckedAt
                          ? `Atualizado ${new Date(d.lastCheckedAt).toLocaleString("pt-BR")}`
                          : "Sem verificação registrada"}
                      </small>
                    </td>
                    <td className="row-actions">
                      <button
                        className="quiet-button"
                        onClick={() => setEdit(d)}
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      {edit && (
        <Editor
          title={edit.id ? "Editar implantação" : "Registrar implantação"}
          fields={fields(edit)}
          close={() => setEdit(null)}
          save={async v => {
            for (const k of ["productId", "customerId"])
              if (v[k]) v[k] = Number(v[k]);
            if (edit.id) await update.mutateAsync({ id: edit.id, ...v });
            else await create.mutateAsync(v);
            await q.refetch();
          }}
        />
      )}
    </>
  );
}

function Support() {
  const [search, setSearch] = useState("");
  const params = new URLSearchParams(window.location.search);
  const deploymentId = Number(params.get("deploymentId")) || undefined;
  const productId = Number(params.get("productId")) || undefined;
  const customerId = Number(params.get("customerId")) || undefined;
  const q = api.support.list.useQuery(
    { search: search || undefined, deploymentId, productId, customerId },
    { refetchInterval: 10000 },
  );
  const customers = api.customers.list.useQuery({}),
    products = api.products.list.useQuery({}),
    deployments = api.deployments.list.useQuery({});
  const [edit, setEdit] = useState(false),
    [comment, setComment] = useState<any>(null);
  const create = api.support.create.useMutation(),
    update = api.support.update.useMutation(),
    add = api.support.addComment.useMutation(),
    silence = api.support.setAlertSilenced.useMutation();
  const data = q.data || [];
  const activeAlerts = data.filter((ticket: any) =>
    !["resolvido", "encerrado"].includes(ticket.status) && !ticket.alertSilencedAt
  );
  const fields = (
    <>
      <Select
        label="Cliente"
        name="customerId"
        options={(customers.data || []).map((c: any) => String(c.id))}
        initial={customerId ? String(customerId) : undefined}
      />
      <Select
        label="Produto"
        name="productId"
        options={(products.data || []).map((p: any) => String(p.id))}
        initial={productId ? String(productId) : undefined}
      />
      <Field label="Implantação relacionada">
        <select name="deploymentId" defaultValue={deploymentId ? String(deploymentId) : ""}>
          <option value="">Sem implantação vinculada</option>
          {(deployments.data || []).filter((d: any) => !productId || d.productId === productId).filter((d: any) => !customerId || d.customerId === customerId).map((d: any) => <option key={d.id} value={String(d.id)}>{d.productName} · {d.customerName} · {nice(d.environment)}</option>)}
        </select>
      </Field>
      <Input label="Assunto" name="title" required />
      <Select
        label="Prioridade"
        name="priority"
        options={["baixa", "normal", "alta", "urgente"]}
      />
      <Select
        label="Status"
        name="status"
        options={[
          "aberto",
          "em_andamento",
          "aguardando_cliente",
          "resolvido",
          "encerrado",
        ]}
      />
      <Input label="Responsável" name="assignee" />
      <Input label="Descrição" name="description" required wide />
    </>
  );
  return (
    <>
      <Head
        kicker="ATENDIMENTO"
        title="Suporte"
        description="Fila de acompanhamento de solicitações por cliente e produto."
        action={
          <Button
            className="primary-btn"
            onClick={() => setEdit(true)}
            disabled={!customers.data?.length || !products.data?.length}
          >
            <Plus size={17} /> Novo chamado
          </Button>
        }
      />
      {activeAlerts.length > 0 && (
        <section className="support-alert-panel" aria-live="polite">
          <div className="support-alert-heading">
            <Bell size={18} />
            <div>
              <b>{activeAlerts.length} {activeAlerts.length === 1 ? "alerta pendente" : "alertas pendentes"}</b>
              <small>O chamado permanece visível até ser resolvido ou encerrado.</small>
            </div>
          </div>
          <p>Alertas no Portal são persistentes. Lembretes automáticos recorrentes, celular e WhatsApp ainda não estão conectados.</p>
        </section>
      )}
      <div className="toolbar">
        <SearchBox
          value={search}
          onChange={setSearch}
          placeholder="Buscar chamados…"
        />
        <span className="result-count">{data.length} chamados</span>
      </div>
      <LoadError q={q} />
      {!q.isLoading &&
        !q.error &&
        (data.length === 0 ? (
          <Empty
            icon={Ticket}
            title="A fila está vazia"
            body="Quando surgir uma solicitação real, registre-a aqui para acompanhar prioridade e andamento."
            action={
              !customers.data?.length || !products.data?.length ? (
                <p className="muted">
                  Cadastre clientes e produtos antes de abrir chamados.
                </p>
              ) : (
                <Button className="primary-btn" onClick={() => setEdit(true)}>
                  <Plus size={16} /> Abrir primeiro chamado
                </Button>
              )
            }
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>CHAMADO</th>
                  <th>CLIENTE / PRODUTO</th>
                  <th>PRIORIDADE</th>
                  <th>STATUS</th>
                  <th>RESPONSÁVEL</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((t: any) => (
                  <tr key={t.id}>
                    <td>
                      <span className="cell-primary">{t.title}</span>
                      <small>{t.description}</small>
                      <small className="investigation-state">
                        Investigação: {nice(t.investigationStatus || "nao_iniciada")}. A análise por IA não está conectada; nenhuma causa foi inferida.
                      </small>
                    </td>
                    <td>
                      {t.customer?.name ||
                        t.customerName ||
                        `Cliente #${t.customerId}`}
                      <small>
                        {t.product?.name ||
                          t.productName ||
                          `Produto #${t.productId}`}
                      </small>
                    </td>
                    <td>
                      <span className={`priority ${t.priority}`}>
                        {nice(t.priority)}
                      </span>
                    </td>
                    <td>
                      <select
                        className="inline-select"
                        value={t.status}
                        onChange={async e => {
                          try {
                            await update.mutateAsync({
                              id: t.id,
                              status: e.target.value,
                            });
                            q.refetch();
                          } catch (err) {
                            toast.error(errText(err));
                          }
                        }}
                      >
                        {[
                          "aberto",
                          "em_andamento",
                          "aguardando_cliente",
                          "resolvido",
                          "encerrado",
                        ].map(s => (
                          <option key={s} value={s}>
                            {nice(s)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{t.assignee || "—"}</td>
                    <td className="row-actions">
                      <button
                        className="quiet-button"
                        onClick={() => setComment(t)}
                      >
                        Adicionar comentário
                      </button>
                      {!(["resolvido", "encerrado"].includes(t.status)) && (
                        <button
                          className="quiet-button"
                          onClick={async () => {
                            try {
                              await silence.mutateAsync({ id: t.id, silenced: !t.alertSilencedAt });
                              await q.refetch();
                              toast.success(t.alertSilencedAt ? "Alerta reativado" : "Alerta silenciado neste chamado");
                            } catch (err) {
                              toast.error(errText(err));
                            }
                          }}
                        >
                          {t.alertSilencedAt ? <Bell size={14} /> : <BellOff size={14} />}
                          {t.alertSilencedAt ? "Reativar alerta" : "Silenciar alerta"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      {edit && (
        <Editor
          title="Abrir chamado"
          fields={fields}
          close={() => setEdit(false)}
          save={async v => {
            for (const k of ["customerId", "productId", "deploymentId"])
              if (v[k]) v[k] = Number(v[k]);
            await create.mutateAsync(v);
            await q.refetch();
          }}
        />
      )}
      {comment && (
        <CommentModal
          ticket={comment}
          close={() => setComment(null)}
          submit={async content => {
            await add.mutateAsync({ ticketId: comment.id, content });
            toast.success("Comentário adicionado");
            setComment(null);
            q.refetch();
          }}
        />
      )}
    </>
  );
}
function CommentModal({
  ticket,
  close,
  submit,
}: {
  ticket: any;
  close: () => void;
  submit: (s: string) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={`Comentário · ${ticket.title}`} close={close}>
      <form
        onSubmit={async e => {
          e.preventDefault();
          const content = String(
            new FormData(e.currentTarget).get("content") || ""
          ).trim();
          if (!content) return;
          setBusy(true);
          try {
            await submit(content);
          } catch (err) {
            toast.error(errText(err));
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="form-grid">
          <Field label="Atualização" wide>
            <textarea
              required
              name="content"
              rows={5}
              placeholder="Registre um acompanhamento…"
            />
          </Field>
        </div>
        <div className="form-actions">
          <Button variant="outline" type="button" onClick={close}>
            Cancelar
          </Button>
          <Button className="primary-btn" disabled={busy}>
            Publicar comentário
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function ProductDetail({ id }: { id: string }) {
  const q = api.products.get.useQuery({ id: Number(id) });
  const mats = api.materials.list.useQuery({ productId: Number(id) });
  const deps = api.deployments.list.useQuery({});
  const [upload, setUpload] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const product = q.data;
  const related = (deps.data || []).filter(
    (d: any) => Number(d.productId) === Number(id)
  );
  const materialVersions = (mats.data || []).flatMap((entry: any) =>
    (entry.versions || []).map((version: any) => ({
      ...version,
      title: entry.group.title,
      category: entry.group.category,
    }))
  );
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const fd = new FormData(f);
    const file = fd.get("file") as File;
    const values = {
      productId: Number(id),
      groupId: String(fd.get("groupId") || "")
        ? Number(fd.get("groupId"))
        : undefined,
      title: String(fd.get("title") || ""),
      category: String(fd.get("category") || "outros"),
      fileName: file.name,
      contentType: file.type || "application/octet-stream",
      fileSize: file.size,
      notes: String(fd.get("notes") || "") || undefined,
    };
    let uploadId: any = null;
    setBusy(true);
    setProgress(8);
    setUploadError("");
    try {
      const target = await api.materials.createUploadTarget.mutateAsync(values);
      uploadId = target.uploadId;
      setProgress(25);
      const response = await fetch(target.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": values.contentType },
        body: file,
      });
      if (!response.ok)
        throw new Error(
          `Armazenamento recusou o arquivo (${response.status}).`
        );
      setProgress(75);
      await api.materials.completeUpload.mutateAsync({ uploadId });
      setProgress(100);
      toast.success("Material enviado e versão atualizada");
      setUpload(false);
      mats.refetch();
    } catch (err: any) {
      if (uploadId)
        try {
          await api.materials.cancelUpload.mutateAsync({ uploadId });
        } catch {}
      setUploadError(errText(err));
      toast.error(errText(err));
    } finally {
      setBusy(false);
    }
  }
  if (q.isLoading)
    return (
      <div className="load-state">
        <LoaderCircle className="spin" /> Carregando produto…
      </div>
    );
  if (q.error)
    return (
      <div className="notice error">
        <AlertCircle />
        {errText(q.error)}
        <button onClick={() => q.refetch()}>Tentar novamente</button>
      </div>
    );
  if (!product)
    return (
      <Empty
        title="Produto não encontrado"
        body="Este registro não existe ou não está disponível."
      />
    );
  return (
    <>
      <Link href="/products" className="back-link">
        <ArrowLeft size={16} /> Voltar para produtos
      </Link>
      <Head
        kicker={`PRODUTO · ${nice(product.kind).toUpperCase()}`}
        title={product.name}
        description={product.description || "Sem descrição cadastrada."}
        action={<span className="status-chip">{nice(product.status)}</span>}
      />
      <section className="panel detail-meta">
        <div>
          <span>VERSÃO ATUAL</span>
          <b className="mono">{product.currentVersion || "—"}</b>
        </div>
        <div>
          <span>URL DE DEMONSTRAÇÃO</span>
          {product.demoUrl ? (
            <a href={product.demoUrl} target="_blank" rel="noreferrer">
              {product.demoUrl}
            </a>
          ) : (
            <b>—</b>
          )}
        </div>
        <div>
          <span>TIPO</span>
          <b>{nice(product.kind)}</b>
        </div>
      </section>
      <section className="section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">OPERAÇÃO</div>
            <h2>Implantações</h2>
          </div>
          <span className="result-count">{related.length} registros</span>
        </div>
        {related.length === 0 ? (
          <div className="compact-empty">
            Nenhuma implantação associada a este produto.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>CLIENTE</th>
                  <th>AMBIENTE</th>
                  <th>VERSÃO</th>
                  <th>STATUS</th>
                  <th>FUNCIONAMENTO</th>
                </tr>
              </thead>
              <tbody>
                {related.map((d: any) => (
                  <tr key={d.id}>
                    <td>
                      {d.customer?.name ||
                        d.customerName ||
                        `Cliente #${d.customerId}`}
                    </td>
                    <td>{nice(d.environment)}</td>
                    <td>{d.installedVersion || "—"}</td>
                    <td>{nice(d.status)}</td>
                    <td>{nice(d.operationalStatus)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">BIBLIOTECA PRIVADA</div>
            <h2>Materiais e versões</h2>
          </div>
          <Button className="primary-btn" onClick={() => setUpload(true)}>
            <CloudUpload size={17} /> Enviar material
          </Button>
        </div>
        <LoadError q={mats} />
        {!mats.isLoading &&
          !mats.error &&
          (!materialVersions.length ? (
            <div className="compact-empty">
              Ainda não há materiais para este produto. Envie arquivos reais;
              versões anteriores permanecem no histórico.
            </div>
          ) : (
            <div className="material-list">
              {materialVersions.map((m: any) => (
                <MaterialRow key={m.id} item={m} />
              ))}
            </div>
          ))}
      </section>
      {upload && (
        <Modal title="Enviar material" close={() => !busy && setUpload(false)}>
          <form onSubmit={send}>
            <div className="form-grid">
              <Input label="Título do material" name="title" required wide />
              <Select
                label="Categoria"
                name="category"
                options={[
                  "implantacao",
                  "comercial",
                  "catalogo",
                  "manual",
                  "video_comercial",
                  "outros",
                ]}
              />
              <Field label="Material relacionado">
                <select name="groupId" defaultValue="">
                  <option value="">Novo material</option>
                  {(mats.data || []).map((entry: any) => (
                    <option key={entry.group.id} value={entry.group.id}>
                      {entry.group.title} · {nice(entry.group.category)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Arquivo" wide>
                <input
                  type="file"
                  name="file"
                  required
                  onChange={() => setProgress(0)}
                />
              </Field>
              <Input label="Observações / versão" name="notes" wide />
            </div>
            {busy && (
              <div className="upload-progress">
                <div>
                  <span>Transferência segura</span>
                  <b>{progress}%</b>
                </div>
                <progress value={progress} max="100" />
              </div>
            )}
            {uploadError && <div className="error-line">{uploadError}</div>}
            <div className="form-actions">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => setUpload(false)}
              >
                Cancelar
              </Button>
              <Button className="primary-btn" disabled={busy}>
                <CloudUpload size={16} />{" "}
                {busy ? "Enviando…" : "Enviar arquivo"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
function MaterialRow({ item }: { item: any }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="material-row">
      <span className="material-icon">
        <FileText size={18} />
      </span>
      <div className="material-info">
        <b>{item.title}</b>
        <span>
          {item.fileName} · {item.contentType} ·{" "}
          {item.sizeBytes
            ? `${(item.sizeBytes / 1024 / 1024).toFixed(1)} MB`
            : "tamanho indisponível"}
        </span>
        <small>
          {nice(item.category)} · versão {item.versionLabel || "—"} ·{" "}
          {item.status === "arquivada" ? "Histórico arquivado" : "Atual"}
          {item.createdAt
            ? ` · ${new Date(item.createdAt).toLocaleDateString("pt-BR")}`
            : ""}
        </small>
      </div>
      <span
        className={`status-chip ${item.status === "arquivada" ? "muted-chip" : "green"}`}
      >
        {item.status === "arquivada" ? "Arquivada" : "Atual"}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            const result = await api.materials.getDownloadUrl.mutateAsync({
              id: item.id,
            });
            window.open(result.url, "_blank", "noopener,noreferrer");
          } catch (e) {
            toast.error(errText(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        <ArrowDownToLine size={15} />
        <span className="download-label">Baixar</span>
      </Button>
    </div>
  );
}
export default function Portal() {
  const auth = useAuth();
  return (
    <Shell>
      <Switch>
        <Route path="/dashboard" component={() => <Dashboard />} />
        <Route path="/active-clients" component={ActiveClientsHome} />
        <Route path="/active-clients/:productId" component={ActiveProductClients} />
        <Route path="/active-clients/:productId/:customerId/:deploymentId/:section" component={ActiveDeploymentDetail} />
        <Route path="/products" component={() => <Products />} />
        <Route path="/products/:id">
          {params => <ProductDetail id={params.id} />}
        </Route>
        <Route path="/customers" component={() => <Customers />} />
        <Route path="/deployments" component={() => <Deployments />} />
        <Route path="/support" component={() => <Support />} />
        <Route>
          <Empty
            title="Página não encontrada"
            body="Escolha uma seção no menu para continuar."
          />
        </Route>
      </Switch>
    </Shell>
  );
}
