import { useEffect, useRef, type KeyboardEvent } from "react";
import type { CustomCellEditorProps } from "ag-grid-react";
import type { ErrorCodeOption, MatrixCell } from "../matrix-types";

type EditorProps = CustomCellEditorProps<unknown, MatrixCell> & {
  catalog: ErrorCodeOption[];
  persisted?: boolean;
};

function handleEditorKey(
  props: EditorProps,
  event: KeyboardEvent<HTMLFieldSetElement>,
) {
  event.stopPropagation();
  if (event.nativeEvent.isComposing) return;
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const controls = [
      ...event.currentTarget.querySelectorAll<HTMLElement>("input, button"),
    ];
    const index = controls.indexOf(event.target as HTMLElement);
    controls[
      (index + (event.key === "ArrowDown" ? 1 : -1) + controls.length) %
        controls.length
    ]?.focus();
    return;
  }
  if (!["Enter", "Escape", "Tab"].includes(event.key)) return;
  event.preventDefault();
  if (event.key === "Escape") props.api.stopEditing(true);
  else props.stopEditing(true);
  props.api.setFocusedCell(props.rowIndex, props.column);
  if (event.key === "Tab") {
    if (event.shiftKey) props.api.tabToPreviousCell();
    else props.api.tabToNextCell();
  }
  const target = props.api.getFocusedCell();
  requestAnimationFrame(() => {
    if (
      target &&
      !props.api.isDestroyed() &&
      !props.api.getEditingCells().length
    ) {
      props.api.setFocusedCell(target.rowIndex, target.column);
    }
  });
}

export function ErrorCodeEditor(props: EditorProps) {
  const first = useRef<HTMLInputElement>(null);
  useEffect(() => {
    first.current?.focus({ preventScroll: true });
  }, []);
  // Grid data can refresh while the popup owns an unsaved draft.
  const revision = useRef(props.initialValue?.revision ?? 0);
  function updateCodes(errorCodes: string[]) {
    props.onValueChange({
      review: "reviewed",
      errorCodes,
      ...(props.persisted ? { revision: revision.current } : {}),
    });
  }
  const codes = props.value?.errorCodes ?? [];
  function toggle(code: string) {
    updateCodes(
      codes.includes(code)
        ? codes.filter((item) => item !== code)
        : [...codes, code],
    );
  }
  return (
    <fieldset
      className="matrix-editor"
      onKeyDown={(event) => handleEditorKey(props, event)}
    >
      <legend>{props.persisted ? "Mã lỗi QC" : "Mã lỗi · bản nháp"}</legend>
      <p>
        ↑/↓ chọn mục · Space bật/tắt · Enter lưu · Esc hủy · Tab lưu và sang ô
      </p>
      {props.catalog.map((item, index) => (
        <label key={item.code}>
          <input
            ref={index === 0 ? first : undefined}
            type="checkbox"
            checked={codes.includes(item.code)}
            onChange={() => toggle(item.code)}
          />
          <span>
            <strong>{item.code}</strong> — {item.label}
          </span>
        </label>
      ))}
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          updateCodes([]);
          first.current?.focus({ preventScroll: true });
        }}
      >
        {props.persisted ? "Đã QC không lỗi" : "Đã QC không lỗi (bản nháp)"}
      </button>
    </fieldset>
  );
}
