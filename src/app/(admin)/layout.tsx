import { Toaster } from "sonner";
import type {Metadata} from "next";
import type {ReactNode} from "react";
export const metadata:Metadata={title:"Portfolio admin",robots:{index:false,follow:false}};
export default function Layout({children}:{children:ReactNode}) {return <>{children}<Toaster richColors position="top-center" /></>;}
