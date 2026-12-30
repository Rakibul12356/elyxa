import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FAQS = [
  {
    q: 'What is Elyxa AI?',
    a: [
      "Elyxa is an AI-powered productivity platform that helps you organize your tasks, habits, goals, and daily schedule in one place. It helps you create realistic plans and adjust them when life doesn't go as expected, so you can stay focused on what matters most.",
    ],
  },
  {
    q: 'How is Elyxa different from other productivity apps?',
    a: [
      'Most productivity tools help you create and track plans. Elyxa goes a step further by helping you adapt when those plans change.',
      'With features like Recalibrate My Day, Elyxa helps you reorganize priorities, adjust your schedule, and keep moving forward instead of starting over.',
    ],
  },
  {
    q: 'What is Recalibrate My Day?',
    a: [
      "Recalibrate My Day is Elyxa's adaptive planning feature.",
      'If your schedule changes, you fall behind, or unexpected responsibilities appear, Elyxa can suggest an updated plan based on your remaining time and priorities.',
      'You can review the suggested adjustments and decide what works best for you.',
    ],
  },
  {
    q: 'Is Elyxa free to use?',
    a: [
      'Yes! Elyxa offers a Free plan with access to basic planning tools and limited AI assistance.',
      'If you want additional AI capabilities, advanced planning features, and more flexibility, you can upgrade to one of our paid plans.',
    ],
  },
  {
    q: 'Can I cancel my subscription anytime?',
    a: [
      'Yes. You can request cancellation of your subscription at any time.',
      'Your renewal date, cancellation details, and access terms are governed by the subscription terms provided during checkout and in your billing settings.',
    ],
  },
];

const FAQItem = ({ faq, animRef, open, onToggle }) => {
  const panelRef = useRef(null);
  return (
    <div ref={animRef} className="overflow-hidden rounded-2xl border border-[#f0f0f0] bg-white">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between px-5 py-4 text-left md:px-7 md:py-5"
      >
        <p className={`font-['Inter',sans-serif] text-[16px] font-semibold ${open ? 'text-[#8022fe]' : 'text-[#181818]'}`}>
          {faq.q}
        </p>
        <div className={`ml-4 flex h-6 w-6 shrink-0 items-center justify-center ${open ? 'text-[#8022fe]' : 'text-[#181818]'}`}>
          {open ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 7H12M7 2V12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          )}
        </div>
      </button>
      <div
        ref={panelRef}
        className="transition-all duration-300 ease-out"
        style={{
          maxHeight: open ? `${panelRef.current?.scrollHeight ?? 600}px` : '0px',
          overflow: 'hidden',
        }}
      >
        <div className="flex flex-col gap-3 px-5 pb-5 font-['Inter',sans-serif] text-[15px] leading-relaxed font-medium text-[#888] md:px-7 md:pb-6">
          {faq.a.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
      </div>
    </div>
  );
};

const FAQHIWSection = () => {
  // Only one answer is open at a time; opening another closes the previous one.
  const [openIndex, setOpenIndex] = useState(null);
  const secRef = useRef(null);
  const headRef = useRef(null);
  const f0 = useRef(null);
  const f1 = useRef(null);
  const f2 = useRef(null);
  const f3 = useRef(null);
  const f4 = useRef(null);
  const faqRefs = [f0, f1, f2, f3, f4];

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(headRef.current, {
        opacity: 0, y: 20, duration: 0.5, ease: 'power2.out',
        scrollTrigger: { trigger: headRef.current, start: 'top 88%', once: true },
      });
      faqRefs.forEach((r, i) => {
        gsap.from(r.current, {
          opacity: 0, y: 14, duration: 0.45, ease: 'power2.out', delay: i * 0.07,
          scrollTrigger: { trigger: r.current, start: 'top 92%', once: true },
        });
      });
    }, secRef);
    return () => ctx.revert();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section ref={secRef} className="w-full bg-[#fcfcfc] py-12.5 md:py-20">
      <div className="mx-auto max-w-385 px-5 md:px-20">
        <div className="mx-auto max-w-225">
          <div ref={headRef} className="mb-6 text-center">
            <h2 className="font-['Inter',sans-serif] text-[26px] font-bold text-[#181818] sm:text-[34px]">
              Frequently Asked <span className="text-[#8022fe]">Questions</span>
              <span className="text-[#14f1d9]">.</span>
            </h2>
            <p className="mt-3 font-['Inter',sans-serif] text-[15px] font-medium text-[#888]">
              Everything you need to know before getting started.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            {FAQS.map((faq, i) => (
              <FAQItem
                key={faq.q}
                faq={faq}
                animRef={faqRefs[i]}
                open={openIndex === i}
                onToggle={() => setOpenIndex((cur) => (cur === i ? null : i))}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQHIWSection;
