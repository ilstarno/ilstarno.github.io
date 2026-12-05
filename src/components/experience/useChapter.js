import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import config from '../../../content/experience.json';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function useChapter(onChange) {
  useGSAP(() => {
    const chapters = gsap.utils.toArray('[data-chapter]');
    chapters.forEach(element => {
      const activate = () => onChange(Number(element.dataset.chapter));
      ScrollTrigger.create({
        trigger: element,
        start: config.scene.motion.scrollStart,
        end: config.scene.motion.scrollEnd,
        onEnter: activate,
        onEnterBack: activate
      });
    });
  }, { dependencies: [onChange] });
}
