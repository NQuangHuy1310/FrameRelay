import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { cn } from "@/shared/lib/utils";
import { CELLS, type PreviewJob } from "./fixture";

export function ScopePreview({
  job,
  viewer,
}: {
  job: PreviewJob;
  viewer: string;
}) {
  const work = job.qc === viewer ? "qc" : "fix";
  return (
    <Dialog>
      <DialogTrigger render={<Button className="min-h-11" variant="outline" />}>
        Xem phạm vi mẫu
      </DialogTrigger>
      <DialogContent
        className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl"
        showCloseButton={false}
      >
        <DialogTitle className="leading-normal">{job.name}</DialogTitle>
        <DialogDescription>
          Minh họa điểm đến Matrix · {work === "qc" ? "QC" : "Annotator"}. Các ô
          cần bạn xử lý được viền đậm. Không ghi dữ liệu thật.
        </DialogDescription>
        <ScopeCells job={job} work={work} />
        <p className="text-sm text-muted-foreground">
          Mã lỗi được giữ ở cả fixed và verified. Phiên bản thật sẽ mở Job và
          định vị ô; server kiểm tra lại quyền và phạm vi.
        </p>
        <DialogClose render={<Button className="min-h-11" variant="outline" />}>
          Đóng phạm vi
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

function ScopeCells({ job, work }: { job: PreviewJob; work: "qc" | "fix" }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2" aria-label="Phạm vi Matrix mẫu">
      {CELLS[job.id].map((cell) => (
        <li
          key={cell.frame}
          className={cn(
            "rounded-lg border p-3 text-sm",
            cell.work === work &&
              "border-primary bg-primary/5 ring-1 ring-primary",
          )}
        >
          <p className="font-semibold">
            Frame {cell.frame} · {cell.codes}
          </p>
          <p className="text-muted-foreground">{cell.label}</p>
          {cell.work === work ? (
            <p className="mt-1 font-medium">Cần bạn xử lý</p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
