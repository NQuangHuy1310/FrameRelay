import Link from "next/link";
export default function NotFound() {
  return (
    <section className="empty-panel">
      <div>
        <h1>Không tìm thấy trang</h1>
        <Link href="/">Về tổng quan</Link>
      </div>
    </section>
  );
}
