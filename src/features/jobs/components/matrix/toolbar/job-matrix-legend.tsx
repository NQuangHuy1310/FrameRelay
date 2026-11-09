import { cellStates } from "../../../const/job-matrix";

export function JobMatrixLegend({
  catalog,
}: {
  catalog: { code: string; label: string }[];
}) {
  return (
    <div className="job-matrix-legend">
      <dl className="job-matrix-code-list" aria-label="Danh sách mã lỗi">
        {catalog.map(({ code, label }) => (
          <div key={code} className="job-matrix-code-item">
            <dt>{code}</dt>
            <dd>{label}</dd>
          </div>
        ))}
      </dl>
      <div className="job-matrix-state-section">
        <h3>Trạng thái ô</h3>
        <ul aria-label="Chú giải màu ô" className="job-matrix-colors">
          {cellStates.map(({ className, symbol, label }) => (
            <li key={label}>
              <span
                className={`job-matrix-swatch ${className}`}
                aria-hidden="true"
              >
                {symbol}
              </span>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
