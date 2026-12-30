import { AlertCircle, ArrowLeft, ChevronRight, Database, FolderKanban, LifeBuoy, LoaderCircle, Radio, Server, ShieldCheck } from "lucide-react";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import DeploymentArtifactManager from "@/pages/DeploymentArtifactManager";
import { trpc } from "@/lib/trpc";

const api = (trpc as any).portal;
const statusLabel: Record<string, string> = {
  nao_monitorada: "Sem monitoramento", operando: "Operando", degradado: "Lento / degradado",
  indisponivel: "Indisponível", manutencao: "Em manutenção",
  ativa: "Ativa", suspensa: "Pausada", encerrada: "Encerrada / cancelada", planejada: "Planejada",
  producao: "Produção", staging: "Staging", demonstracao: "Demonstração",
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
  const deploymentsQuery = api.deployments.list.useQuery({}, { refetchInterval: 30000 });
  const busy = categories.isLoading || productsQuery.isLoading || deploymentsQuery.isLoading;
  const error = categories.error || productsQuery.error || deploymentsQuery.error;
  const products = productsQuery.data || [];
  const deploymentRows = deploymentsQuery.data || [];
  return <PageFrame>
    <PageHead kicker="CLIENTES · ATIVOS E HISTÓRICO" title="Clientes por produto" description="A lista acompanha ativações, pausas e encerramentos, com atualização automática a cada 30 segundos enquanto a página está aberta." />
    {busy ? <Loading /> : error ? <ErrorBox error={error} retry={() => { categories.refetch(); productsQuery.refetch(); deploymentsQuery.refetch(); }} /> : (
      <div className="active-category-list">
        {(categories.data || []).map((category: any) => {
          const categoryProducts = products.filter((p: any) => p.categoryId === category.id && deploymentRows.some((d: any) => d.productId === p.id));
          return <section className="active-category-section" key={category.id}>
            <div className="active-category-title"><span className="active-category-icon"><FolderKanban size={18} /></span><div><h2>{category.name}</h2><small>{categoryProducts.length} {categoryProducts.length === 1 ? "produto implantado" : "produtos implantados"}</small></div></div>
            {categoryProducts.length ? <div className="active-product-grid">{categoryProducts.map((product: any) => {
              const rows = deploymentRows.filter((d: any) => d.productId === product.id);
              const activeCount = rows.filter((d: any) => d.status === "ativa").length;
              const pastCount = rows.filter((d: any) => d.status === "suspensa" || d.status === "encerrada").length;
              const plannedCount = rows.filter((d: any) => d.status === "planejada").length;
              return <Link className="active-product-card" href={`/active-clients/${product.id}`} key={product.id}><Server size={19} /><span><b>{product.name}</b><small>{activeCount} ativos · {pastCount} pausados/encerrados{plannedCount ? ` · ${plannedCount} planejados` : ""}</small></span><ChevronRight size={17} /></Link>;
            })}</div> : <p className="active-empty-hint">Nenhuma implantação registrada nesta categoria.</p>}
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
  const deploymentsQuery = api.deployments.list.useQuery({}, { refetchInterval: 30000 });
  const customersQuery = api.customers.listAll.useQuery({});
  const product = (productsQuery.data || []).find((p: any) => p.id === id);
  const deployments = (deploymentsQuery.data || []).filter((d: any) => d.productId === id);
  const customerMap = new Map((customersQuery.data || []).map((c: any) => [c.id, c]));
  if (productsQuery.isLoading || deploymentsQuery.isLoading || customersQuery.isLoading) return <PageFrame><Loading /></PageFrame>;
  if (productsQuery.error || deploymentsQuery.error || customersQuery.error) return <PageFrame><ErrorBox error={productsQuery.error || deploymentsQuery.error || customersQuery.error} retry={() => { productsQuery.refetch(); deploymentsQuery.refetch(); customersQuery.refetch(); }} /></PageFrame>;
  const active = deployments.filter((d: any) => d.status === "ativa");
  const previous = deployments.filter((d: any) => d.status === "suspensa" || d.status === "encerrada");
  const planned = deployments.filter((d: any) => d.status === "planejada");
  const row = (deployment: any) => {
    const customer: any = customerMap.get(deployment.customerId);
    return <article className="active-customer-row" key={deployment.id}>
      <div className="active-customer-main"><span className="active-customer-avatar">{(customer?.name || deployment.customerName || "C").slice(0, 1).toUpperCase()}</span><div><b>{customer?.name || deployment.customerName || `Cliente #${deployment.customerId}`}</b><small>{customer?.company || "Empresa não informada"} · {label(deployment.environment)} · versão {deployment.installedVersion || "não informada"}</small><small>{customer?.contactName || "Contato não informado"} · {customer?.email || "Sem e-mail"} · {customer?.phone || "Sem telefone"}</small></div></div>
      <span className={`status-chip ${deployment.status === "ativa" ? "green" : deployment.status === "encerrada" ? "muted-chip" : "amber"}`}>{label(deployment.status)}</span>
      <Link className="active-open-link" href={`/active-clients/${id}/${deployment.customerId}/${deployment.id}/data`}>Dados / suporte <ChevronRight size={15} /></Link>
    </article>;
  };
  return <PageFrame>
    <PageHead kicker="CLIENTES · PRODUTO" title={product?.name || "Produto"} description="Cadastro consolidado de clientes ativos, pausados, encerrados e planejados. Atualização automática a cada 30 segundos enquanto a tela está aberta." back="/active-clients" />
    {!product ? <div className="active-empty-hint">Produto não encontrado ou arquivado.</div> : deployments.length === 0 ? <div className="active-empty-hint">Ainda não há implantações registradas para este produto.</div> : <>
      <section className="active-category-section"><div className="active-category-title"><span className="active-category-icon"><Server size={18} /></span><div><h2>Clientes ativos</h2><small>{active.length} implantações</small></div></div>{active.length ? <div className="active-customer-list">{active.map(row)}</div> : <p className="active-empty-hint">Nenhuma implantação ativa.</p>}</section>
      <section className="active-category-section"><div className="active-category-title"><span className="active-category-icon"><FolderKanban size={18} /></span><div><h2>Clientes anteriores</h2><small>Implantações pausadas ou encerradas · histórico preservado</small></div></div>{previous.length ? <div className="active-customer-list">{previous.map(row)}</div> : <p className="active-empty-hint">Nenhuma implantação pausada ou encerrada.</p>}</section>
      {planned.length > 0 && <section className="active-category-section"><div className="active-category-title"><span className="active-category-icon"><ShieldCheck size={18} /></span><div><h2>Implantações planejadas</h2><small>{planned.length} registros</small></div></div><div className="active-customer-list">{planned.map(row)}</div></section>}
    </>}
  </PageFrame>;
}

export function ActiveDeploymentDetail() {
  const { productId = "", customerId = "", deploymentId = "", section = "data" } = useParams();
  const productKey = Number(productId), customerKey = Number(customerId), deploymentKey = Number(deploymentId);
  const productQuery = api.products.get.useQuery({ id: productKey });
  const deploymentsQuery = api.deployments.list.useQuery({}, { refetchInterval: 30000 });
  const customersQuery = api.customers.listAll.useQuery({});
  const ticketsQuery = api.support.list.useQuery({ deploymentId: deploymentKey, productId: productKey, customerId: customerKey }, { refetchInterval: 30000 });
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
      <div className="active-data-grid"><div><small>NOME DO CLIENTE</small><b>{customer?.name || deployment.customerName || `#${customerKey}`}</b></div><div><small>EMPRESA</small><b>{customer?.company || "Não informada"}</b></div><div><small>PESSOA DE CONTATO</small><b>{customer?.contactName || "Não informada"}</b></div><div><small>E-MAIL</small><b>{customer?.email || "Não informado"}</b></div><div><small>TELEFONE</small><b>{customer?.phone || "Não informado"}</b></div><div><small>STATUS DO CADASTRO</small><b>{label(customer?.status)}</b></div><div><small>DATA DO CADASTRO</small><b>{date(customer?.createdAt)}</b></div><div className="wide"><small>OBSERVAÇÕES DO CLIENTE</small><b>{customer?.notes || "Nenhuma observação cadastrada."}</b></div><div><small>AMBIENTE</small><b>{label(deployment.environment)}</b></div><div><small>SITUAÇÃO DA IMPLANTAÇÃO</small><b>{label(deployment.status)}</b></div><div><small>ENDEREÇO DA IMPLANTAÇÃO</small><b>{deployment.url || "Não informado"}</b></div><div><small>VERSÃO INSTALADA</small><b>{deployment.installedVersion || "Não informada"}</b></div><div><small>DATA DA IMPLANTAÇÃO</small><b>{date(deployment.deployedAt || deployment.createdAt)}</b></div><div className="wide"><small>OBSERVAÇÕES DA IMPLANTAÇÃO</small><b>{deployment.notes || "Nenhuma observação cadastrada."}</b></div></div>
      <div className="data-boundary-note"><ShieldCheck size={16} /><span>Esta área mostra somente dados de gestão mantidos no Portal. Ela não acessa, copia nem espelha o banco operacional da oficina CEO IA.</span></div>
      <div className="active-materials"><h3>Arquivos gerais do cliente</h3><p>Documentos privados associados ao cadastro, independentes dos materiais deste produto.</p><Link href={`/customers/${customerKey}/files`}><Button variant="outline"><FolderKanban size={16} /> Abrir pasta geral do cliente</Button></Link></div>
      <div className="active-materials"><h3>Arquivos e materiais do produto</h3>{materialsQuery.isLoading ? <Loading /> : materialsQuery.error ? <ErrorBox error={materialsQuery.error} retry={() => materialsQuery.refetch()} /> : materials.length ? materials.map((m: any) => <div className="active-material-row" key={m.id}><b>{m.title}</b><span>{m.fileName} · {label(m.category)} · {m.status === "arquivada" ? "Histórico" : "Atual"}</span></div>) : <p className="active-empty-hint">Ainda não há materiais cadastrados para este produto.</p>}</div>
    </section>}
    {currentSection === "realtime" && <section className="active-detail-card"><div className="active-detail-heading"><Radio size={19} /><div><h2>Estado operacional</h2><p>Estado registrado para esta implantação, sem alegar telemetria não configurada.</p></div></div>
      <div className="realtime-status"><span className={`status-light ${deployment.operationalStatus === "operando" ? "good" : deployment.operationalStatus === "indisponivel" ? "bad" : "pending"}`} /><div><small>ESTADO ATUAL</small><b>{label(deployment.operationalStatus)}</b><span>{!deployment.lastCheckedAt ? "Sem verificação registrada" : deployment.healthUpdateSource === "monitoramento" ? "Fonte registrada: monitoramento" : "Atualização manual registrada no Portal"}</span></div></div>
      <div className="active-data-grid"><div><small>ÚLTIMA ATUALIZAÇÃO</small><b>{date(deployment.lastCheckedAt)}</b></div><div><small>URL REGISTRADA</small><b>{deployment.url || "Não informada"}</b></div></div>
      {deployment.healthUpdateSource !== "monitoramento" && <div className="data-boundary-note"><AlertCircle size={16} /><span>Este Portal ainda não consulta automaticamente o sistema do cliente. Para verificar se está lento ou indisponível, é necessária uma integração de health check/heartbeat.</span></div>}
    </section>}
    {currentSection === "remote" && <section className="active-detail-card"><div className="active-detail-heading"><LifeBuoy size={19} /><div><h2>Suporte remoto · manutenção</h2><p>Atualizações de arquivo e histórico da implantação deste cliente, separados da fila de chamados.</p></div></div>
      <DeploymentArtifactManager deployment={deployment} />
      <div className="active-remote-note">O pacote enviado fica no armazenamento privado do Portal e as versões anteriores ficam preservadas em Backups. Ainda não há agente/conector remoto de execução: nenhum arquivo é enviado à máquina ou publicado no ambiente do cliente por esta tela.</div>
      <div className="active-materials"><h3>Chamados relacionados (seção separada)</h3>
        {ticketsQuery.isLoading ? <Loading /> : ticketsQuery.error ? <ErrorBox error={ticketsQuery.error} retry={() => ticketsQuery.refetch()} /> : (ticketsQuery.data || []).length ? <div className="active-ticket-list">{(ticketsQuery.data || []).map((ticket: any) => <div className="active-ticket-row" key={ticket.id}><div><b>{ticket.title}</b><small>{label(ticket.status)} · prioridade {label(ticket.priority)} · atualizado {date(ticket.updatedAt)}</small></div><span className={`status-chip ${ticket.status === "aberto" || ticket.status === "em_andamento" ? "amber" : ""}`}>{label(ticket.status)}</span></div>)}</div> : <p className="active-empty-hint">Não há chamados registrados para esta implantação.</p>}
        <Link href={`/support?deploymentId=${deploymentKey}&productId=${productKey}&customerId=${customerKey}`}><Button variant="outline"><LifeBuoy size={16} /> Abrir chamado</Button></Link>
      </div>
    </section>}
  </PageFrame>;
}
