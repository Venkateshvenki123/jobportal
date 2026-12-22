import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import {
  PATHWISE_DEFAULT_URLS,
  PathwiseFooter,
  PathwiseNavbar,
} from "./shared/PathwiseChrome";
import EditorialInfoPage from "./shared/EditorialInfoPage";

const aboutRoot = document.getElementById("about-page-root");
const contactRoot = document.getElementById("contact-page-root");

if (aboutRoot) {
  createRoot(aboutRoot).render(
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col justify-between bg-[#050505] text-white">
        <PathwiseNavbar activeKey="about" urls={PATHWISE_DEFAULT_URLS} />
        <EditorialInfoPage
          eyebrow="CAREER/HUB"
          heading="About career/hub"
          description="We built career/hub to strip away the noise of crowded job boards and endless tutorials—connecting ambitious builders directly to verified roles, focused courses, and practical career resources."
          homeUrl="/"
        />
        <PathwiseFooter urls={PATHWISE_DEFAULT_URLS} />
      </div>
    </MotionConfig>
  );
}

if (contactRoot) {
  createRoot(contactRoot).render(
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col justify-between bg-[#050505] text-white">
        <PathwiseNavbar activeKey="contact" urls={PATHWISE_DEFAULT_URLS} />
        <EditorialInfoPage
          eyebrow="CAREER/HUB"
          heading="Get in touch"
          description="Have a question about an opening, want to suggest a free learning track, or looking to partner with us? Reach our editorial team anytime and we will respond promptly."
          homeUrl="/"
        />
        <PathwiseFooter urls={PATHWISE_DEFAULT_URLS} />
      </div>
    </MotionConfig>
  );
}
