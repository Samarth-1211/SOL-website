"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useGSAP } from "@gsap/react";

let registered = false;

if (typeof window !== "undefined" && !registered) {
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Draggable, InertiaPlugin, useGSAP);
  // House eases — use these names everywhere so motion feels like one hand.
  CustomEase.create("luxe", "M0,0 C0.22,1 0.36,1 1,1");
  CustomEase.create("silk", "M0,0 C0.65,0 0.35,1 1,1");
  gsap.defaults({ ease: "luxe" });
  registered = true;
}

export { gsap, ScrollTrigger, SplitText, CustomEase, Draggable, InertiaPlugin, useGSAP };
