import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import HeroBanner from "./Slide";
import About from "./About";
import HowWeWork from "./HowWeWork";
import Quote from "./Quote";

export default function Home() {
  const { hash } = useLocation();

  // Support deep links like /#quote (also used by the navbar from other pages).
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);

  return (
    <>
      <HeroBanner />
      <About />
      <HowWeWork />
      <Quote />
    </>
  );
}
