import { LinkButton } from "@/components/ui/Button";
import { Island } from "@/components/visuals/Island";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <div className="h-[200px] w-[230px]">
        <Island level={1} hp={45} />
      </div>
      <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.2em] text-primary">Error 404</p>
      <h1 className="mt-1 font-display text-4xl font-black tracking-tight text-ink">Halaman Tidak Ketemu</h1>
      <p className="mt-3 text-mute">Halaman yang kamu cari tidak ada di sini. Yuk kembali ke bentengmu.</p>
      <div className="mt-6">
        <LinkButton href="/">
          Kembali ke Beranda
        </LinkButton>
      </div>
    </div>
  );
}
