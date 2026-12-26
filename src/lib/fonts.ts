import { Cairo, DM_Serif_Display } from "next/font/google";

/** The two apps' own typefaces, used only inside their demos. */
export const serif = DM_Serif_Display({ subsets: ["latin"], weight: "400", display: "swap" });
/** Arabic letters download only when a visitor switches language. */
export const cairo = Cairo({ subsets: ["arabic"], display: "swap", preload: false });
