import { useState, type FormEvent } from "react";
import { ArrowDownToLine, CloudUpload, FileText, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";

const api = (trpc as any).portal;
const errorText = (error: any) => error?.message || "Não foi possível concluir a operação.";

export default function DeploymentArtifactManager({ deployment }: { deployment: any }) {
  const q = api.deployments.artifacts.list.useQuery({ deploymentId: Number(deployment.id) });
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get("file") as File | null;
    if (!file?.size) return;
    const contentType = file.type || "application/octet-stream";
    let uploadId: number | undefined;
    setBusy(true);
    setError("");
    try {
      const target = await api.deployments.artifacts.createUploadTarget.mutateAsync({
        deploymentId: Number(deployment.id),
        versionLabel: String(fd.get("versionLabel") || ""),
        fileName: file.name,
        contentType,
        fileSize: file.size,
        source: String(fd.get("source") || ""),
        notes: String(fd.get("notes") || "") || undefined,
      });
      uploadId = target.uploadId;
      const response = await fetch(target.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": contentType },
        body: file,
      });
      if (!response.ok) throw new Error(`Falha no armazenamento privado (${response.status}).`);
      await api.deployments.artifacts.completeUpload.mutateAsync({ uploadId });
      toast.success("Pacote atualizado no Portal; a versão anterior foi preservada em Backups.");
      setOpen(false);
      await q.refetch();
    } catch (e: any) {
      if (uploadId) {
        try { await api.deployments.artifacts.cancelUpload.mutateAsync({ uploadId }); } catch {}
      }
      const message = errorText(e);
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  const backups = (q.data || []).filter((artifact: any) => artifact.status === "arquivada").length;
  return <div className="artifact-manager">
    <Button size="sm" className="primary-btn" onClick={() => setOpen(true)}>
      <CloudUpload size={14} /> Atualizar
    </Button>
    <span className="tiny">Backups: {backups}</span>
    {open && <div className="modal-backdrop">
      <section className="modal">
        <div className="modal-head">
          <h2>Atualizar pacote · {deployment.customerName || `Cliente #${deployment.customerId}`}</h2>
          <button className="icon-btn" disabled={busy} onClick={() => setOpen(false)} aria-label="Fechar">×</button>
        </div>
        <div className="notice"><ShieldCheck size={16} /><span>O upload torna este o pacote atual no Portal e preserva a versão anterior em Backups. Não há provedor de implantação conectado: este envio não altera os arquivos nem publica uma versão no ambiente do cliente.</span></div>
        <form onSubmit={upload}>
          <div className="form-grid">
            <label className="field"><span>Versão do arquivo</span><input name="versionLabel" required maxLength={120} placeholder="Ex.: 1.2.0" /></label>
            <label className="field"><span>Origem do arquivo</span><input name="source" required maxLength={240} placeholder="Ex.: build local, projeto/repositório" /></label>
            <label className="field wide"><span>Arquivo (até 1 GB)</span><input name="file" type="file" required accept=".zip,.tar,.gz,.7z,.apk,.aab,.exe,.msi,.dmg,.deb,.rpm,.appimage,.html,.css,.js,.pdf" /></label>
            <label className="field wide"><span>Observações da atualização</span><textarea name="notes" maxLength={2000} rows={3} /></label>
          </div>
          {busy && <p className="muted">Enviando arquivo ao armazenamento privado…</p>}
          {error && <div className="error-line">{error}</div>}
          <div className="form-actions">
            <Button type="button" variant="outline" disabled={busy} onClick={() => setOpen(false)}>Cancelar</Button>
            <Button className="primary-btn" disabled={busy}><CloudUpload size={15} />{busy ? "Enviando…" : "Enviar e arquivar versão anterior"}</Button>
          </div>
        </form>
        <h3>Histórico / Backups desta implantação</h3>
        {q.isLoading ? <p>Carregando histórico…</p> : q.error ? <div className="error-line">{errorText(q.error)}</div> : (q.data || []).length === 0 ? <p className="muted">Nenhum pacote enviado para esta implantação.</p> : <div className="material-list">{q.data.map((artifact: any) => <div className="material-row" key={artifact.id}>
          <span className="material-icon"><FileText size={17} /></span>
          <div className="material-info">
            <b>{artifact.fileName} · {artifact.versionLabel}</b>
            <span>{artifact.contentType} · {(artifact.sizeBytes / 1024 / 1024).toFixed(1)} MB · origem: {artifact.source}</span>
            <small>{artifact.status === "atual" ? "Pacote atual no Portal (não publicado)" : "Backup arquivado"} · responsável #{artifact.uploadedBy} · {new Date(artifact.createdAt).toLocaleString("pt-BR")}{artifact.notes ? ` · ${artifact.notes}` : ""}</small>
          </div>
          <Button variant="outline" size="sm" onClick={async () => {
            try {
              const result = await api.deployments.artifacts.getDownloadUrl.mutateAsync({ id: artifact.id });
              window.open(result.url, "_blank", "noopener,noreferrer");
            } catch (e) { toast.error(errorText(e)); }
          }}><ArrowDownToLine size={14} /> Baixar</Button>
        </div>)}</div>}
      </section>
    </div>}
  </div>;
}
