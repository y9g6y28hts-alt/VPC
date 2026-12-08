import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { Services } from "@/components/sections/Services";
import { Method } from "@/components/sections/Method";
import { Sectors } from "@/components/sections/Sectors";
import { Cases } from "@/components/sections/Cases";
import { Principles } from "@/components/sections/Principles";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  const year = new Date().getFullYear();
  return (
    <>
      <Hero />
      <Manifesto />
      <Services />
      <Method />
      <Sectors />
      <Cases />
      <Principles />
      <Contact year={year} />
    </>
  );
}
