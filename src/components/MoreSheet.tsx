// "Více" - the last slot of the tab bar. A bottom sheet holding the tabs that do not
// fit a phone-width bar and the sheet-level actions (new character, share, backup).
// Native <dialog>, same as InfoDialog: focus trap, Esc and the backdrop come for free.
import { useEffect, useRef, type MouseEvent } from 'react';

export interface MoreItem {
  id: string;
  label: string;
  hint: string;
  /** Marks the tab that is open right now. */
  current?: boolean;
  onSelect: () => void;
}

interface Props {
  open: boolean;
  onClose: () => void;
  /** Tabs moved out of the bar; CSS hides the section once the bar is wide enough to show them itself. */
  tabs: MoreItem[];
  actions: MoreItem[];
}

export function MoreSheet({ open, onClose, tabs, actions }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // A click on the ::backdrop is reported as a click on the <dialog> itself.
  function onClick(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) onClose();
  }

  // Close first: while the sheet is modal the rest of the page is inert, and the
  // actions open a file picker, the share sheet or another dialog out there.
  function select(item: MoreItem) {
    ref.current?.close();
    onClose();
    item.onSelect();
  }

  function list(items: MoreItem[]) {
    return (
      <ul className="more__list">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="more__item"
              aria-current={item.current ? 'page' : undefined}
              onClick={() => select(item)}
            >
              <span className="more__label">{item.label}</span>
              <span className="note">{item.hint}</span>
            </button>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <dialog ref={ref} className="dialog more" aria-labelledby="more-title" onClose={onClose} onClick={onClick}>
      <div className="dialog__panel">
        <header className="dialog__header">
          <h2 id="more-title">Více</h2>
          <button type="button" className="chip" onClick={onClose} autoFocus>
            Zavřít
          </button>
        </header>
        <div className="dialog__body">
          <section className="more__section more__section--tabs">
            <h3 className="more__heading">Záložky</h3>
            {list(tabs)}
          </section>
          <section className="more__section">
            <h3 className="more__heading">Postava a záloha</h3>
            {list(actions)}
          </section>
        </div>
      </div>
    </dialog>
  );
}
