import { Island } from "@/components/visuals/Island";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-8">
      <div className="mb-5 flex flex-col items-center text-center">
        <div className="h-[190px] w-[220px]">
          <Island level={3} hp={100} decorations={["tree", "flag", "lantern"]} />
        </div>
        <h1 className="mt-2 font-display text-4xl font-black leading-none tracking-tight text-ink">
          MyDuit <span className="text-primary">Gweh</span>
        </h1>
        <p className="mt-2.5 text-sm font-medium text-mute">Catat duit, bangun benteng, kumpulkan XP.</p>
      </div>
      {children}
    </main>
  );
}
