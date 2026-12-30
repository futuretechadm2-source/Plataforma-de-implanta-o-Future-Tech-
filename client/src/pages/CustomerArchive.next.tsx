import { useState, type FormEvent } from "react";
import { Link } from "wouter";
import { ArrowDownToLine, ArrowLeft, CloudUpload, FileText, FolderKanban, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";

const api = (trpc as any).portal;
const errorText = (error: any) => error?.message || "Não foi possível concluir a operação.";
const date = (value: string | Date) => new Date(value).toLocaleString("pt-BR");

export default function CustomerArchive({ customerId }: { customerId: number }) {
  const q = api.customers.files.list.useQuery({ customerId });
  const artifacts = api.deployments.artifacts.listForCustomer.useQuery({ customerId });
  const customerQuery = api.customers.listAll.useQuery({});
  const customer = (customerQuery.data || []).find((row: any) => row.id === customerId);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState("");

  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const file = new FormData(e.currentTarget).get("file") as File | null;
    if (!file?.size) return;
    const contentType = file.type || "application/octet-stream";
    let uploadId: number | undefined;
    setBusy(true);
    try {
      const target = await api.customers.files.createUploadTarget.mutateAsync({
        customerId, fileName: file.name, contentType, fileSize: file.size,
        notes: notes.trim() || undefined,
      });
      uploadId = target.uploadId;
      const response = await fetch(target.uploadUrl, { method: "PUT", headers: { "Content-Type": contentType }, body: file });
      if (!response.ok) throw new Error(`Falha no armazenamento (${response.status}).`);
      await api.customers.files.completeUpload.mutateAsync({ uploadId });
      toast.success("Arquivo adicionado à pasta privada do cliente.");
      setNotes(""); setUploadOpen(false); await q.refetch();
    } catch (error) {
      if (uploadId) try { await api.customers.files.cancelUpload.mutateAsync({ uploadId }); } catch {}
      toast.error(errorText(error));
    } finally { setBusy(false); }
  }

  return <main className="page-wrap">
    <Link href="/customers" className="back-link"><ArrowLeft size={16} /> Voltar para clientes</Link>
    <div className="page-head"><div><div className="eyebrow">PASTA PRIVADA DO CLIENTE</div><h1>{customer?.company || customer?.name || `Cliente #${customerId}`}</h1><p>Documentos gerais e backups de pacotes vinculados às implantações deste cliente.</p></div><Button className="primary-btn" onClick={() => setUploadOpen(true)}><CloudUpload size={16} /> Enviar arquivo</Button></div>
    <div className="notice"><ShieldCheck size={17} /><span>Esta pasta guarda arquivos enviados ao Portal. Os pacotes e backups não são cópia automática do sistema em execução, do banco ou dos dados operacionais do cliente.</span></div>

    <section className="section-block">
      <div className="section-heading"><div><div className="eyebrow">ARQUIVOS DO CLIENTE</div><h2>Documentos gerais</h2></div></div>
      {q.isLoading ? <div className="load-state">Carregando arquivos…</div> : q.error ? <div className="notice error">{errorText(q.error)} <button onClick={() => q.refetch()}>Tentar novamente</button></div> : (q.data || []).length === 0 ? <div className="empty"><div className="empty-icon"><FileText size={22} /></div><h3>Pasta pronta para receber arquivos</h3><p>O espaço documental está associado ao cadastro do cliente. Envie arquivos autorizados para começar.</p><Button className="primary-btn" onClick={() => setUploadOpen(true)}><CloudUpload size={16} /> Enviar primeiro arquivo</Button></div> : <div className="material-list">{(q.data || []).map((file: any) => <div className="material-row" key={file.id}><span className="material-icon"><FileText size={18} /></span><div className="material-info"><b>{file.fileName}</b><span>{file.contentType} · {(file.sizeBytes / 1024 / 1024).toFixed(1)} MB</span><small>{file.notes || "Sem observações"} · enviado {date(file.createdAt)}</small></div><Button variant="outline" size="sm" onClick={async () => { try { const result = await api.customers.files.getDownloadUrl.mutateAsync({ id: file.id }); window.open(result.url, "_blank", "noopener,noreferrer"); } catch (error) { toast.error(errorText(error)); } }}><ArrowDownToLine size={15} /> Baixar</Button></div>)}</div>}
    </section>

    <section className="section-block">
      <div className="section-heading"><div><div className="eyebrow">HISTÓRICO DE VERSÕES</div><h2><FolderKanban size={20} /> Backups das implantações</h2></div><span className="result-count">{(artifacts.data || []).length} arquivos</span></div>
      <p className="muted">Cada atualização arquiva o pacote anterior por implantação. A lista registra produto, arquivo, versão, origem, tamanho, responsável e data.</p>
      {artifacts.isLoading ? <div className="load-state">Carregando Backups…</div> : artifacts.error ? <div className="notice error">{errorText(artifacts.error)} <button onClick={() => artifacts.refetch()}>Tentar novamente</button></div> : (artifacts.data || []).length === 0 ? <div className="compact-empty">Ainda não há pacotes ou versões arquivadas para este cliente.</div> : <div className="material-list">{(artifacts.data || []).map((item: any) => <div className="material-row" key={item.id}><span className="material-icon"><FileText size={18} /></span><div className="material-info"><b>{item.fileName} · {item.versionLabel}</b><span>{item.productName} · {item.environment} · {item.contentType} · {(item.sizeBytes / 1024 / 1024).toFixed(1)} MB</span><small>Origem: {item.source} · {item.status === "arquivada" ? "Backup arquivado" : "Pacote atual do Portal — não publicado"} · responsável #{item.uploadedBy} · {date(item.createdAt)}{item.notes ? ` · ${item.notes}` : ""}</small></div><Button variant="outline" size="sm" onClick={async () => { try { const result = await api.deployments.artifacts.getDownloadUrl.mutateAsync({ id: item.id }); window.open(result.url, "_blank", "noopener,noreferrer"); } catch (error) { toast.error(errorText(error)); } }}><ArrowDownToLine size={15} /> Baixar</Button></div>)}</div>}
    </section>

    {uploadOpen && <div className="modal-backdrop"><section className="modal"><div className="modal-head"><h2>Enviar arquivo do cliente</h2><button className="icon-btn" disabled={busy} onClick={() => setUploadOpen(false)}>×</button></div><form onSubmit={upload}><div className="form-grid"><label className="field wide"><span>Arquivo (até 1 GB)</span><input name="file" type="file" required accept="application/pdf,text/plain,text/csv,application/json,application/zip,image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm" /></label><label className="field wide"><span>Observações</span><textarea value={notes} onChange={event => setNotes(event.target.value)} maxLength={2000} rows={3} /></label></div><div className="form-actions"><Button type="button" variant="outline" disabled={busy} onClick={() => setUploadOpen(false)}>Cancelar</Button><Button className="primary-btn" disabled={busy}>{busy ? "Enviando…" : "Enviar arquivo"}</Button></div></form></section></div>}
  </main>;
}
