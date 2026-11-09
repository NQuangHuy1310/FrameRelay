import { expect, type Page } from "@playwright/test";

export async function watchFrameUpdates(page: Page, changedTrackId?: string) {
  const container = page.locator(".ag-grid-viewport");
  await expect(container.locator(".ag-cell").first()).toBeVisible();
  await container.evaluate((element) => {
    const isFrame = (cell: Element | null) =>
      !!cell && /^\d+$/.test(cell.getAttribute("col-id") ?? "");
    const state = {
      updates: 0,
      changedRows: new Set<string>(),
      cells: [...element.querySelectorAll(".ag-cell")].filter(isFrame),
    };
    const observer = new MutationObserver((records) => {
      state.updates += records.filter((record) => {
        const target =
          record.target instanceof Element
            ? record.target
            : record.target.parentElement;
        if (isFrame(target?.closest(".ag-cell") ?? null)) {
          const row = target?.closest(".ag-row")?.getAttribute("row-id");
          if (row) state.changedRows.add(row);
          return true;
        }
        return [...record.addedNodes, ...record.removedNodes].some(
          (node) =>
            node instanceof Element &&
            (isFrame(node) ||
              [...node.querySelectorAll(".ag-cell")].some(isFrame)),
        );
      }).length;
    });
    observer.observe(element, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    Object.assign(element, { frameWatch: { state, observer } });
  });
  return async () => {
    const result = await container.evaluate((element) => {
      const { state, observer } = (
        element as HTMLElement & {
          frameWatch: {
            state: {
              updates: number;
              cells: Element[];
              changedRows: Set<string>;
            };
            observer: MutationObserver;
          };
        }
      ).frameWatch;

      observer.disconnect();
      return {
        updates: state.updates,
        changedRows: [...state.changedRows],
        retained: state.cells.every((cell) => cell.isConnected),
      };
    });
    expect(result.retained).toBe(true);
    if (changedTrackId) {
      expect(result.updates).toBeGreaterThan(0);
      expect(result.changedRows).toEqual([changedTrackId]);
    } else expect(result.updates).toBe(0);
  };
}
