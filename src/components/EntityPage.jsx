import { tr } from "../i18n";
import { useState, useEffect } from 'react';
export default function EntityPage({
  title,
  description,
  items,
  fields,
  columns,
  onSave,
  onDelete,
  validate
}) {
  const [query, setQuery] = useState(''),
    [filter, setFilter] = useState('All'),
    [editing, setEditing] = useState(null),
    [draft, setDraft] = useState(null),
    [error, setError] = useState(''),
    [pending, setPending] = useState(null),
    [notice, setNotice] = useState('');
  useEffect(() => {
    const fn = e => {
      if (e.key === 'Escape') {
        setDraft(null);
        setPending(null);
      }
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, []);
  const statusField = fields.find(f => f.key === 'status');
  const start = item => {
    setEditing(item?.id ?? null);
    setDraft(item ? {
      ...item
    } : Object.fromEntries(fields.map(f => [f.key, f.default ?? f.options?.[0]?.value ?? f.options?.[0] ?? ''])));
    setError('');
  };
  const visible = items.filter(item => (filter === 'All' || item.status === filter) && columns.some(c => [c.render ? c.render(item) : item[c.key], tr(item[c.key])].some(v=>String(v??'').toLowerCase().includes(query.toLowerCase()))));
  async function submit(e) {
    e.preventDefault();
    const cleaned = {
      ...draft
    };
    for (const f of fields) {
      if (f.type === 'number') cleaned[f.key] = Number(cleaned[f.key]);else if (typeof cleaned[f.key] === 'string') cleaned[f.key] = cleaned[f.key].trim();
      if (f.required !== false && (cleaned[f.key] === '' || cleaned[f.key] == null)) {
        setError(`${tr(f.label)} ${tr("is required.")}`);
        return;
      }
    }
    const issue = validate?.(cleaned, editing);
    if (issue) {
      setError(issue);
      return;
    }
    const result = await onSave({
      ...cleaned,
      id: editing ?? window.crypto?.randomUUID?.() ?? Date.now()
    });
    if (result) {
      setError(result);
      return;
    }
    setDraft(null);
    setNotice('Record saved.');
  }
  return <><section className="page-heading"><div><p className="eyebrow">{tr("HOTEL OPERATIONS")}</p><h1>{tr(title)}</h1><p>{tr(description)}</p></div><button className="primary" onClick={() => start()}>+ {tr('Add '+(title === 'Staff' ? 'employee' : title === 'Housekeeping' ? 'task' : title === 'Restaurant' ? 'order' : title.toLowerCase().replace(/s$/, '')))}</button></section>{notice && <p role="status" className="notice">{tr(notice)}</p>}<section className="panel"><div className="toolbar"><input aria-label={`${tr("Search")} ${tr(title)}`} placeholder={`${tr("Search")} ${tr(title).toLowerCase()}…`} value={query} onChange={e => setQuery(e.target.value)} />{statusField && <select aria-label={tr("Filter status")} value={filter} onChange={e => setFilter(e.target.value)}><option value="All">{tr("All")}</option>{statusField.options.map(s => <option key={s} value={s}>{tr(s)}</option>)}</select>}<span className="muted count">{visible.length}{" "}{tr("records")}</span></div><div className="table-wrap"><table><thead><tr>{columns.map(c => <th key={c.key}>{tr(c.label)}</th>)}<th>{tr("Actions")}</th></tr></thead><tbody>{visible.map(item => <tr key={item.id}>{columns.map(c => <td key={c.key}>{c.key === 'status' ? <span className={'badge ' + String(item.status).toLowerCase().replaceAll(' ', '-')}>{tr(item.status)}</span> : c.render ? c.render(item) : fields.find(f=>f.key===c.key)?.options?.every(o=>typeof o==='string') ? tr(item[c.key]) : item[c.key]}</td>)}<td className="actions"><button className="secondary" onClick={() => start(item)}>{tr("Edit")}</button><button className="danger" onClick={() => {
                  setPending(item.id);
                  setNotice('');
                }}>{tr("Delete")}</button></td></tr>)}{!visible.length && <tr><td colSpan={columns.length + 1} className="empty">{tr("No records found.")}</td></tr>}</tbody></table></div></section>{pending !== null && <div className="overlay"><section className="dialog" role="dialog" aria-modal="true" aria-label={tr("Confirm deletion")}><h2>{tr("Delete this record?")}</h2><p>{tr("This action cannot be undone.")}</p><div className="dialog-actions"><button className="secondary" onClick={() => setPending(null)}>{tr("Cancel")}</button><button className="danger" onClick={async () => {
            setNotice(await onDelete(pending) || 'Record deleted.');
            setPending(null);
          }}>{tr("Confirm delete")}</button></div></section></div>}{draft && <div className="overlay" onClick={() => setDraft(null)}><section className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" onClick={e => e.stopPropagation()}><div className="dialog-heading"><h2 id="dialog-title">{tr(editing === null ? 'Add record' : 'Edit record')}</h2><button className="secondary" aria-label={tr("Close")} onClick={() => setDraft(null)}>×</button></div><form onSubmit={submit}><div className="form-grid">{fields.map(f => <label key={f.key}>{tr(f.label)}{f.options ? <select required={f.required !== false} value={draft[f.key] ?? ''} onChange={e => setDraft({
                ...draft,
                [f.key]: e.target.value
              })}><option value="" disabled>{tr("Select\u2026")}</option>{f.options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{typeof o==='string'?tr(o):o.label}</option>)}</select> : <input required={f.required !== false} type={f.type || 'text'} min={f.min} step={f.step} value={draft[f.key] ?? ''} onChange={e => setDraft({
                ...draft,
                [f.key]: e.target.value
              })} />}</label>)}</div>{error && <p role="alert" className="error">{tr(error)}</p>}<div className="dialog-actions"><button type="button" className="secondary" onClick={() => setDraft(null)}>{tr("Cancel")}</button><button className="primary" type="submit">{tr("Save record")}</button></div></form></section></div>}</>;
}