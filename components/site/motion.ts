'use client';

import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, CustomEase);
/** The one house curve. CSS uses the same values through --house. */
CustomEase.create('house', '0.65,0,0.35,1');
gsap.defaults({ ease: 'house', duration: 0.5 });
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };
