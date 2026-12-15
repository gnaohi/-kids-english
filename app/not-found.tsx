import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <div className="emoji text-8xl">🙈</div>
      <h1 className="mt-4 font-display text-4xl font-extrabold text-violet-600">Ối! Không tìm thấy trang</h1>
      <Link href="/" className="chunky mt-6 inline-block rounded-full bg-violet-500 px-6 py-3 text-lg font-extrabold text-white">
        Về trang chủ
      </Link>
    </div>
  );
}
