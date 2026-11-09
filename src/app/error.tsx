"use client";
import { Button } from "@/shared/components/ui/button";
export default function Error({ reset }: { reset: () => void }) {
  return (
    <section role="alert" className="empty-panel">
      <div>
        <h1>Không thể tải nội dung</h1>
        <p>Vui lòng thử lại.</p>
        <Button onClick={reset}>Thử lại</Button>
      </div>
    </section>
  );
}
