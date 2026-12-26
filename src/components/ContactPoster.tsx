import Image from "next/image";
import { Mail, Phone as PhoneIcon } from "lucide-react";
import { profile } from "@/data/portfolio";
import { Phone3D } from "./Phone3D";
import { StatusBar } from "./StatusBar";

const [first, last] = profile.name.split(" ");
const button = "grid h-[19cqw] w-[19cqw] place-items-center rounded-full text-white transition-[scale] duration-300 group-hover:scale-105 group-active:scale-95";

/** Jatin's photo as an iOS Contact Poster. The buttons really do start an email or a call. */
export function ContactPoster() {
  return (
    <Phone3D finish="brand" pose={{ y: 0.42, x: 0.06, z: -0.03 }} className="[--phone-w:min(20rem,74vw)]">
      <div className="relative h-full overflow-hidden bg-brand text-on-brand">
        <div aria-hidden className="absolute -left-1/4 top-[24%] aspect-square w-[150%] rounded-full bg-white/20" />
        <StatusBar />
        <div className="absolute inset-x-0 top-[9.5%] text-center">
          <p className="text-[4.8cqw] font-semibold">{profile.role}</p>
          <p className="display mt-[1.5cqw] text-[21cqw] leading-[0.86]"><span className="block">{first}</span> {last}</p>
        </div>
        <Image src="/brand/jatin.webp" alt={`${profile.name}, in a black T-shirt`} width={790} height={1255} sizes="(max-width: 40rem) 100vw, 30rem"
          className="absolute left-1/2 top-[28.8%] w-[122%] max-w-none -translate-x-1/2" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[38%] bg-linear-to-t from-black/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-[7%] flex justify-around px-[8cqw] text-[4.2cqw] font-semibold text-white">
          <a href={`mailto:${profile.email}`} className="group flex flex-col items-center gap-[2cqw]">
            <span className={`${button} bg-[#0a6fd6]`}><Mail aria-hidden className="h-[8cqw] w-[8cqw]" /></span>Email
          </a>
          <a href={`tel:${profile.phone.replaceAll(" ", "")}`} className="group flex flex-col items-center gap-[2cqw]">
            <span className={`${button} bg-[#14803a]`}><PhoneIcon aria-hidden className="h-[8cqw] w-[8cqw]" /></span>Call
          </a>
        </div>
      </div>
    </Phone3D>
  );
}
