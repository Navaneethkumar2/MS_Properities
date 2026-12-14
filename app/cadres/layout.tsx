import type { ReactNode } from "react";
import MasterDataLayout from "../master-data-layout";

export default function CadresLayout({ children }: { children: ReactNode }) {
  return <MasterDataLayout section="cadres">{children}</MasterDataLayout>;
}
