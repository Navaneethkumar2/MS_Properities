import type { ReactNode } from "react";

export default function MasterDataLayout({ children }: { children: ReactNode; section: string; customerView?: string }) {
  return <>{children}</>;
}
