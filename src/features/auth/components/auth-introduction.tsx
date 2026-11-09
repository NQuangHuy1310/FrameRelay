import Link from "next/link";
import { Layers, ListChecks, ScanLine, UsersRound } from "lucide-react";

const capabilities = [
  {
    icon: UsersRound,
    title: "Cùng một không gian",
    description: "Tổ chức nhóm, phân công Task và theo dõi từng Job.",
  },
  {
    icon: ScanLine,
    title: "Rõ đến từng frame",
    description:
      "Đánh dấu tiến độ Annotation và gửi phần đã hoàn thành cho QC.",
  },
  {
    icon: ListChecks,
    title: "Phản hồi có ngữ cảnh",
    description: "Theo dõi mã lỗi, cập nhật bản sửa và xác nhận kết quả QC.",
  },
];

function ProjectCapabilities() {
  return (
    <ul className="mt-10 hidden gap-6 min-[901px]:grid">
      {capabilities.map(({ icon: Icon, title, description }) => (
        <li key={title} className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center text-foreground">
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h3 className="text-sm font-semibold">{title}</h3>
            <p className="mt-1 text-xs leading-[1.8] text-muted-foreground">
              {description}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function AuthIntroduction() {
  return (
    <section
      data-auth-introduction
      className="flex min-w-0 flex-col justify-between gap-8 border-b bg-muted px-6 py-8 min-[901px]:gap-16 min-[901px]:border-r min-[901px]:border-b-0 min-[901px]:p-[clamp(32px,4vw,72px)]"
      aria-labelledby="project-title"
    >
      <Link
        href="/"
        className="inline-flex w-fit items-center gap-3 text-[21px] font-semibold tracking-[-0.8px] text-foreground"
        aria-label="FrameRelay — Về tổng quan"
      >
        <Layers aria-hidden="true" className="size-7" />
        <span>
          FrameRelay
          <span className="mt-0.5 block text-[10px] tracking-[2px] text-muted-foreground">
            ANNOTATION + QC
          </span>
        </span>
      </Link>
      <div className="my-auto w-full max-w-160 min-[901px]:max-w-140">
        <p className="text-[10px] font-semibold tracking-[1.8px] text-foreground">
          KẾT NỐI ANNOTATION & QC
        </p>
        <h2
          id="project-title"
          className="mt-3 mb-4 text-3xl leading-[1.3] font-semibold tracking-[-1.5px] text-balance min-[901px]:mt-5 min-[901px]:mb-6 min-[901px]:text-[clamp(28px,3.1vw,48px)]"
        >
          Từng frame rõ ràng.
          <br />
          Cả nhóm cùng một nhịp.
        </h2>
        <p className="max-w-120 text-[15px] leading-[1.8] text-muted-foreground">
          Từ phân công đến kiểm tra chất lượng, FrameRelay giúp nhóm của bạn
          phối hợp và theo dõi công việc trong một không gian chung.
        </p>
        <ProjectCapabilities />
      </div>
      <p className="hidden text-xs leading-[1.8] text-muted-foreground min-[901px]:block">
        Tập trung vào chất lượng, cùng nhau tiến về phía trước.
      </p>
    </section>
  );
}
