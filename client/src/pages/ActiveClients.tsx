import { AlertCircle, ArrowLeft, ChevronRight, Database, FolderKanban, LifeBuoy, LoaderCircle, Radio, Server, ShieldCheck } from "lucide-react";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";

const api = (trpc as any).portal;
const statusLabel: Record<string, string> = {
  nao_monitorada: "Sem monitoramento", operando: "Operando", degradado: "Degradado",
  indisponivel: "Indisponível", manutencao: "Em manutenção",
  ativa: "Implantação ativa", producao: "Produção", staging: "Staging", demonstracao: "Demonstração",
  aberto: "Aberto", em_andamento: "Em andamento", aguardando_cliente: "Aguardando cliente",
  resolvido: "Resolvido", encerrado: "Encerrado", baixa: "Baixa", normal: "Normal", alta: "Alta", urgente: "Urgente",
};
const label = (value: string | null | undefined) => value ? statusLabel[value] || value.replaceAll("_", " ") : "—";
const date = (value: string | Date | null | undefined) => value ? new Date(value).toLocaleString("pt-BR") : "Sem atualização registrada";
const errorText = (error: any) => error?.message || "Não foi possível carregar os dados.";

function PageFrame({ children }: { children: React.ReactNode }) {
  return <div className="active-clients-page">{children}</div>;
}
function PageHead({ kicker, title, description, back = "/dashboard" }: { kicker: string; title: string; description: string; back?: string }) {
  return <><Link href={back} className="active-back"><ArrowLeft size={15} /> Voltar</Link><header className="active-page-head"><span>{kicker}</span><h1>{title}</h1><p>{description}</p></header></>;
}
function ErrorBox({ error, retry }: { error: any; retry: () => void }) {
  return <div className="notice error"><AlertCircle size={18} /><span>{errorText(error)}</span><button onClick={retry}>Tentar novamente</button></div>;
}
function Loading() { return <div className="load-state"><LoaderCircle className="spin" /> Carregando implantações…</div>; }

export function ActiveClientsHome() {
  const categories = api.catalog.list.useQuery();
  const productsQuery = api.products.list.useQuery({});
  const deploymentsQuery = api.deployments.list.useQuery({}, { refetchInterval: 10000 });
  const busy = categories.isLoading || productsQuery.isLoading || deploymentsQuery.isLoading;
  const error = categories.error || productsQuery.error || deploymentsQuery.error;
  const products = productsQuery.data || [];
  const activeDeployments = (deploymentsQuery.data || []).filter((d: any) => d.status === "ativa");
  return <PageFrame>
    <PageHead kicker="CLIENTES ATIVOS · SUPORTE / DADOS" title="Sistemas implantados" description="Escolha uma categoria e um sistema para ver os clientes com implantação ativa." />
    {busy ? <Loading /> : error ? <ErrorBox error={error} retry={() => { categories.refetch(); productsQuery.refetch(); deploymentsQuery.refetch(); }} /> : (
      <div className="active-category-list">
        {(categories.data || []).map((category: any) => {
          const categoryProducts = products.filter((p: any) => p.categoryId === category.id && activeDeployments.some((d: any) => d.productId === p.id));
          return <section className="active-category-section" key={category.id}>
            <div className="active-category-title"><span className="active-category-icon"><FolderKanban size={18} /></span><div><h2>{category.name}</h2><small>{categoryProducts.length} {categoryProducts.length === 1 ? "sistema implantado" : "sistemas implantados"}</small></div></div>
            {categoryProducts.length ? <div className="active-product-grid">{categoryProducts.map((product: any) => {
              const count = activeDeployments.filter((d: any) => d.productId === product.id).length;
              return <Link className="active-product-card" href={`/active-clients/${product.id}`} key={product.id}><Server size={19} /><span><b>{product.name}</b><small>{count} {count === 1 ? "cliente ativo" : "clientes ativos"}</small></span><ChevronRight size={17} /></Link>;
            })}</div> : <p className="active-empty-hint">Nenhum produto desta categoria tem implantação ativa registrada.</p>}
          </section>;
        })}
        {!(categories.data || []).length && <div className="active-empty-hint">Não há categorias ativas no catálogo.</div>}
      </div>
    )}
  </PageFrame>;
}

export function ActiveProductClients() {
  const { productId = "" } = useParams();
  const id = Number(productId);
  const productsQuery = api.products.list.useQuery({});
  const deploymentsQuery = api.deployments.list.useQuery({}, { refetchInterval: 10000 });
  const product = (productsQuery.data || []).find((p: any) => p.id === id);
  const deployments = (deploymentsQuery.data || []).filter((d: any) => d.productId === id && d.status === "ativa");
  if (productsQuery.isLoading || deploymentsQuery.isLoading) return <PageFrame><Loading /></PageFrame>;
  if (productsQuery.error || deploymentsQuery.error) return <PageFrame><ErrorBox error={productsQuery.error || deploymentsQuery.error} retry={() => { productsQuery.refetch(); deploymentsQuery.refetch(); }} /></PageFrame>;
  return <PageFrame>
    <PageHead kicker="CLIENTES ATIVOS · SISTEMA" title={product?.name || "Sistema"} description="Clientes vinculados a implantações ativas deste produto." back="/active-clients" />
    {!product ? <div className="active-empty-hint">Produto não encontrado ou arquivado.</div> : deployments.length === 0 ? <div className="active-empty-hint">Este sistema não tem clientes com implantação ativa registrada.</div> : (
      <div className="active-customer-list">{deployments.map((deployment: any) => <article className="active-customer-row" key={deployment.id}>
        <div className="active-customer-main"><span className="active-customer-avatar">{(deployment.customerName || "C").slice(0, 1).toUpperCase()}</span><div><b>{deployment.customerName || `Cliente #${deployment.customerId}`}</b><small>{label(deployment.environment)} · versão {deployment.installedVersion || "não informada"}</small></div></div>
        <span className={`status-chip ${deployment.operationalStatus === "operando" ? "green" : deployment.operationalStatus === "indisponivel" ? "red" : ""}`}>{label(deployment.operationalStatus)}</span>
        <Link className="active-open-link" href={`/active-clients/${id}/${deployment.customerId}/${deployment.id}/data`}>Abrir cliente <ChevronRight size={15} /></Link>
      </article>)}</div>
    )}
  </PageFrame>;
}

export function ActiveDeploymentDetail() {
  const { productId = "", customerId = "", deploymentId = "", section = "data" } = useParams();
  const productKey = Number(productId), customerKey = Number(customerId), deploymentKey = Number(deploymentId);
  const productQuery = api.products.get.useQuery({ id: productKey });
  const deploymentsQuery = api.deployments.list.useQuery({}, { refetchInterval: 10000 });
  const customersQuery = api.customers.list.useQuery({});
  const ticketsQuery = api.support.list.useQuery({ deploymentId: deploymentKey, productId: productKey, customerId: customerKey }, { refetchInterval: 10000 });
  const materialsQuery = api.materials.list.useQuery({ productId: productKey });
  const deployment = (deploymentsQuery.data || []).find((d: any) => d.id === deploymentKey && d.productId === productKey && d.customerId === customerKey);
  const customer = (customersQuery.data || []).find((c: any) => c.id === customerKey);
  const product = productQuery.data;
  const tabBase = `/active-clients/${productKey}/${customerKey}/${deploymentKey}`;
  const loading = productQuery.isLoading || deploymentsQuery.isLoading || customersQuery.isLoading;
  if (loading) return <PageFrame><Loading /></PageFrame>;
  const error = productQuery.error || deploymentsQuery.error || customersQuery.error;
  if (error) return <PageFrame><ErrorBox error={error} retry={() => { productQuery.refetch(); deploymentsQuery.refetch(); customersQuery.refetch(); }} /></PageFrame>;
  if (!deployment || !product) return <PageFrame><PageHead kicker="CLIENTE ATIVO" title="Vínculo não encontrado" description="A implantação pode ter sido encerrada ou não pertence a este produto e cliente." back={`/active-clients/${productKey}`} /></PageFrame>;
  const currentSection = ["data", "realtime", "remote"].includes(section) ? section : "data";
  const materials = (materialsQuery.data || []).flatMap((item: any) => item.versions.map((version: any) => ({ ...version, title: item.group.title, category: item.group.category })));
  return <PageFrame>
    <PageHead kicker={`CLIENTE · ${product.name}`} title={customer?.company || customer?.name || deployment.customerName || `Cliente #${customerKey}`} description={`${label(deployment.environment)} · implantação ${label(deployment.status)} · ${product.name}`} back={`/active-clients/${productKey}`} />
    <nav className="active-client-tabs">
      <Link className={currentSection === "data" ? "selected" : ""} href={`${tabBase}/data`}><Database size={16} /> Armazenamento e dados</Link>
      <Link className={currentSection === "realtime" ? "selected" : ""} href={`${tabBase}/realtime`}><Radio size={16} /> Tempo real</Link>
      <Link className={currentSection === "remote" ? "selected" : ""} href={`${tabBase}/remote`}><LifeBuoy size={16} /> Suporte remoto</Link>
    </nav>
    {currentSection === "data" && <section className="active-detail-card"><div className="active-detail-heading"><Database size={19} /><div><h2>Dados registrados no Portal</h2><p>Metadados desta implantação e materiais vinculados ao produto.</p></div></div>
      <div className="active-data-grid"><div><small>CLIENTE</small><b>{customer?.name || deployment.customerName || `#${customerKey}`}</b></div><div><small>EMPRESA</small><b>{customer?.company || "Não informada"}</b></div><div><small>CONTATO / E-MAIL</small><b>{customer?.contactName || customer?.email || "Não informado"}</b></div><div><small>AMBIENTE</small><b>{label(deployment.environment)}</b></div><div><small>ENDEREÇO DA IMPLANTAÇÃO</small><b>{deployment.url || "Não informado"}</b></div><div><small>VERSÃO INSTALADA</small><b>{deployment.installedVersion || "Não informada"}</b></div><div className="wide"><small>OBSERVAÇÕES DA IMPLANTAÇÃO</small><b>{deployment.notes || "Nenhuma observação cadastrada."}</b></div></div>
      <div className="data-boundary-note"><ShieldCheck size={16} /><span>Esta área mostra somente dados de gestão mantidos no Portal. Ela não acessa, copia nem espelha o banco operacional da oficina CEO IA.</span></div>
      <div className="active-materials"><h3>Arquivos e materiais do produto</h3>{materialsQuery.isLoading ? <Loading /> : materialsQuery.error ? <ErrorBox error={materialsQuery.error} retry={() => materialsQuery.refetch()} /> : materials.length ? materials.map((m: any) => <div className="active-material-row" key={m.id}><b>{m.title}</b><span>{m.fileName} · {label(m.category)} · {m.status === "arquivada" ? "Histórico" : "Atual"}</span></div>) : <p className="active-empty-hint">Ainda não há materiais cadastrados para este produto.</p>}</div>
    </section>}
    {currentSection === "realtime" && <section className="active-detail-card"><div className="active-detail-heading"><Radio size={19} /><div><h2>Estado operacional</h2><p>Estado registrado para esta implantação, sem alegar telemetria não configurada.</p></div></div>
      <div className="realtime-status"><span className={`status-light ${deployment.operationalStatus === "operando" ? "good" : deployment.operationalStatus === "indisponivel" ? "bad" : "pending"}`} /><div><small>ESTADO ATUAL</small><b>{label(deployment.operationalStatus)}</b><span>{!deployment.lastCheckedAt ? "Sem verificação registrada" : deployment.healthUpdateSource === "monitoramento" ? "Fonte registrada: monitoramento" : "Atualização manual registrada no Portal"}</span></div></div>
      <div className="active-data-grid"><div><small>ÚLTIMA ATUALIZAÇÃO</small><b>{date(deployment.lastCheckedAt)}</b></div><div><small>URL REGISTRADA</small><b>{deployment.url || "Não informada"}</b></div></div>
      {deployment.healthUpdateSource !== "monitoramento" && <div className="data-boundary-note"><AlertCircle size={16} /><span>Este Portal ainda não consulta automaticamente o sistema do cliente. Para verificar se está lento ou indisponível, é necessária uma integração de health check/heartbeat.</span></div>}
    </section>}
    {currentSection === "remote" && <section className="active-detail-card"><div className="active-detail-heading"><LifeBuoy size={19} /><div><h2>Suporte remoto</h2><p>Chamados relacionados a este cliente, sistema e implantação.</p></div></div>
      {ticketsQuery.isLoading ? <Loading /> : ticketsQuery.error ? <ErrorBox error={ticketsQuery.error} retry={() => ticketsQuery.refetch()} /> : (ticketsQuery.data || []).length ? <div className="active-ticket-list">{(ticketsQuery.data || []).map((ticket: any) => <div className="active-ticket-row" key={ticket.id}><div><b>{ticket.title}</b><small>{label(ticket.status)} · prioridade {label(ticket.priority)} · atualizado {date(ticket.updatedAt)}</small></div><span className={`status-chip ${ticket.status === "aberto" || ticket.status === "em_andamento" ? "amber" : ""}`}>{label(ticket.status)}</span></div>)}</div> : <p className="active-empty-hint">Não há chamados registrados para esta implantação.</p>}
      <div className="active-remote-note">O Portal organiza chamados e acompanhamento; não inicia uma sessão de acesso remoto.</div><Link href={`/support?deploymentId=${deploymentKey}&productId=${productKey}&customerId=${customerKey}`}><Button className="primary-btn"><LifeBuoy size={16} /> Abrir chamado relacionado</Button></Link>
    </section>}
  </PageFrame>;
}
