import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Archive, Check, ChevronDown, ChevronUp, LoaderCircle, Pencil, Plus, RotateCcw, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

const api = (trpc as any).portal.catalog;

type Category = {
  id: number;
  name: string;
  status: "ativa" | "arquivada";
  productCount: number;
};

export default function CategorySettings({ onClose }: { onClose: () => void }) {
  const query = api.manageList.useQuery();
  const create = api.create.useMutation();
  const update = api.update.useMutation();
  const archive = api.archive.useMutation();
  const restore = api.restore.useMutation();
  const move = api.move.useMutation();
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [busy, setBusy] = useState(false);
  const categories: Category[] = query.data || [];

  async function refresh() {
    await query.refetch();
  }

  async function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newName.trim();
    if (!name) return;
    setBusy(true);
    try {
      await create.mutateAsync({ name });
      setNewName("");
      await refresh();
      toast.success("Categoria adicionada");
    } catch (error: any) {
      toast.error(error?.message || "Não foi possível adicionar a categoria.");
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !editName.trim()) return;
    setBusy(true);
    try {
      await update.mutateAsync({ id: editing.id, name: editName.trim() });
      setEditing(null);
      await refresh();
      toast.success("Categoria atualizada");
    } catch (error: any) {
      toast.error(error?.message || "Não foi possível atualizar a categoria.");
    } finally {
      setBusy(false);
    }
  }

  async function archiveCategory(category: Category) {
    const message = category.productCount
      ? `Retirar “${category.name}” da lista ativa? Os ${category.productCount} produto(s) e seu histórico serão preservados.`
      : `Retirar “${category.name}” da lista ativa? A categoria poderá ser restaurada depois.`;
    if (!window.confirm(message)) return;
    setBusy(true);
    try {
      await archive.mutateAsync({ id: category.id });
      await refresh();
      toast.success("Categoria retirada da lista ativa");
    } catch (error: any) {
      toast.error(error?.message || "Não foi possível retirar a categoria.");
    } finally {
      setBusy(false);
    }
  }

  async function restoreCategory(category: Category) {
    setBusy(true);
    try {
      await restore.mutateAsync({ id: category.id });
      await refresh();
      toast.success("Categoria restaurada");
    } catch (error: any) {
      toast.error(error?.message || "Não foi possível restaurar a categoria.");
    } finally {
      setBusy(false);
    }
  }

  async function moveCategory(category: Category, direction: "up" | "down") {
    setBusy(true);
    try {
      const result = await move.mutateAsync({ id: category.id, direction });
      await refresh();
      if (result?.moved) toast.success("Ordem das categorias atualizada");
    } catch (error: any) {
      toast.error(error?.message || "Não foi possível reordenar a categoria.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
      <section className="modal category-settings-modal" role="dialog" aria-modal="true" aria-labelledby="category-settings-title">
        <div className="modal-head">
          <div>
            <div className="eyebrow">CATÁLOGO DO PORTAL</div>
            <h2 id="category-settings-title">Configurações de categorias</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar configurações"><X size={18} /></button>
        </div>
        <p className="modal-copy">Inclua ou edite categorias. Retirar uma categoria a arquiva e mantém produtos e histórico preservados.</p>
        <form className="category-add-form" onSubmit={addCategory}>
          <label className="field category-add-field">
            <span>Nova categoria</span>
            <input value={newName} maxLength={180} onChange={event => setNewName(event.target.value)} placeholder="Nome da categoria" required />
          </label>
          <Button className="primary-btn" disabled={busy || !newName.trim()}><Plus size={16} /> Incluir</Button>
        </form>
        {query.isLoading ? (
          <div className="load-state"><LoaderCircle className="spin" /> Carregando categorias…</div>
        ) : query.error ? (
          <div className="notice error">Não foi possível carregar as categorias. <button onClick={() => query.refetch()}>Tentar novamente</button></div>
        ) : (
          <div className="category-settings-list">
            {categories.map(category => (
              <div className={`category-setting-row ${category.status === "arquivada" ? "is-archived" : ""}`} key={category.id}>
                {editing?.id === category.id ? (
                  <form className="category-edit-form" onSubmit={saveEdit}>
                    <input autoFocus value={editName} maxLength={180} onChange={event => setEditName(event.target.value)} aria-label="Nome da categoria" />
                    <Button variant="outline" size="sm" disabled={busy || !editName.trim()} aria-label="Salvar categoria"><Check size={15} /></Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)} aria-label="Cancelar edição"><X size={15} /></Button>
                  </form>
                ) : (
                  <>
                    <span className="category-setting-name">{category.name}</span>
                    <span className="category-setting-meta">{category.productCount} {category.productCount === 1 ? "produto" : "produtos"}{category.status === "arquivada" ? " · arquivada" : ""}</span>
                    <div className="category-setting-actions">
                      {category.status === "ativa" ? (
                        <>
                          <Button variant="ghost" size="sm" disabled={busy || categories.filter(item => item.status === "ativa")[0]?.id === category.id} onClick={() => moveCategory(category, "up")} aria-label={`Mover ${category.name} para cima`}><ChevronUp size={15} /></Button>
                          <Button variant="ghost" size="sm" disabled={busy || categories.filter(item => item.status === "ativa").at(-1)?.id === category.id} onClick={() => moveCategory(category, "down")} aria-label={`Mover ${category.name} para baixo`}><ChevronDown size={15} /></Button>
                          <Button variant="ghost" size="sm" disabled={busy} onClick={() => { setEditing(category); setEditName(category.name); }} aria-label={`Editar ${category.name}`}><Pencil size={15} /></Button>
                          <Button variant="ghost" size="sm" disabled={busy} onClick={() => archiveCategory(category)} aria-label={`Retirar ${category.name}`}><Archive size={15} /></Button>
                        </>
                      ) : (
                        <Button variant="ghost" size="sm" disabled={busy} onClick={() => restoreCategory(category)}><RotateCcw size={15} /> Restaurar</Button>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
            {!categories.length && <div className="compact-empty">Nenhuma categoria cadastrada.</div>}
          </div>
        )}
        <div className="form-actions"><Button variant="outline" onClick={onClose}>Concluir</Button></div>
      </section>
    </div>
  );
}
