import { motion } from 'framer-motion';
import { fadeInUp } from '../../animations/variants.jsx';
import Button from '../common/Button';
import SocialLink from '../common/SocialLink';
import socialData from '../../assets/data/social.json';
import profile from '../../assets/data/profile.json';

const Contact = () => {
  return (
    <section className="w-full min-h-[calc(100vh-80px)] flex flex-col justify-center items-center px-4 sm:px-8 lg:px-12 pt-28 sm:pt-36 pb-16 sm:pb-20 relative overflow-hidden">
      {/* Background Green Glow & Lighting Spotlights */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-accent/15 dark:bg-accent/20 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-accent/10 dark:bg-accent/15 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-20 left-10 w-[350px] h-[350px] bg-emerald-500/10 dark:bg-accent/10 rounded-full blur-[130px] pointer-events-none -z-10" />

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#d1d5db_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none -z-10 opacity-50" />

      {/* Main Container - Centered Vertically & Horizontally */}
      <div className="max-w-[1480px] w-full mx-auto flex flex-col justify-center items-center flex-1 my-auto px-4 sm:px-8 lg:px-12">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-[1020px] w-full mx-auto text-center bg-white/90 dark:bg-[#121212]/95 backdrop-blur-xl border border-neutral-200/80 dark:border-white/10 rounded-[32px] px-6 sm:px-14 lg:px-18 py-16 sm:py-24 lg:py-28 shadow-xl dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:border-accent/40 hover:shadow-[0_0_50px_rgba(37,211,102,0.18)] transition-all duration-300 flex flex-col items-center gap-10 sm:gap-14 relative overflow-hidden"
          style={{ paddingTop: '80px', paddingBottom: '80px' }}
        >
          {/* Card Internal Ambient Green Radial Glow */}
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[500px] h-[250px] bg-accent/15 dark:bg-accent/25 rounded-full blur-[80px] pointer-events-none" />

          {/* 1. Header Group: Title + Subtitle (with Top Margin) */}
          <div className="flex flex-col items-center gap-5 sm:gap-6 w-full max-w-3xl px-2 sm:px-6 pt-4 sm:pt-6 relative z-10">
            {/* Title */}
            <h2 className="font-sans font-extrabold text-3xl sm:text-4xl lg:text-[46px] tracking-tight text-neutral-900 dark:text-white leading-[1.15]">
              {profile.contact.heading}{' '}
              <span className="text-accent-text">{profile.contact.headingAccent}</span>
            </h2>
            
            {/* Subtitle Description */}
            <p className="text-base sm:text-lg lg:text-xl text-neutral-600 dark:text-neutral-300 leading-relaxed font-normal max-w-2xl">
              {profile.contact.description}
            </p>
          </div>
          
          {/* 2. CTA Action Group */}
          <div className="flex flex-col items-center gap-4 w-full pt-2 relative z-10">
            {(socialData.email || socialData.linkedin) && (
              <div className="flex flex-wrap justify-center items-center gap-5 sm:gap-6 w-full">
                {socialData.email && (
                  <Button variant="primary" href={socialData.email}>
                    Email Me
                  </Button>
                )}
                {socialData.linkedin && (
                  <Button variant="outline" href={socialData.linkedin}>
                    LinkedIn
                  </Button>
                )}
              </div>
            )}
          </div>
          
          {/* Resume preview */}
          {socialData.resume && socialData.resumeThumbnail && (
            <a
              href={socialData.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-5 text-left rounded-2xl border border-neutral-200/80 dark:border-white/10 p-4 pr-6 hover:border-accent/50 transition-colors relative z-10 outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <img
                src={socialData.resumeThumbnail}
                alt="First page of Akshay RR's resume"
                width="497"
                height="702"
                loading="lazy"
                className="w-20 h-auto rounded-md border border-neutral-200 dark:border-white/10 shadow-sm"
              />
              <span className="flex flex-col gap-1">
                <span className="text-base font-semibold text-neutral-900 dark:text-white group-hover:text-accent-text transition-colors">
                  Resume
                </span>
                <span className="text-sm text-neutral-600 dark:text-neutral-400">PDF, opens in a new tab</span>
              </span>
            </a>
          )}

          {/* 3. Social Links Row (with Increased Internal Padding) */}
          {(socialData.github || socialData.linkedin || socialData.leetcode || socialData.resume || socialData.email) && (
            <div className="w-full pt-10 sm:pt-12 pb-6 sm:pb-8 border-t border-neutral-200/50 dark:border-neutral-800/60 flex flex-col items-center gap-6 sm:gap-7 relative z-10">
              <p className="text-xs font-bold tracking-widest text-neutral-400 dark:text-neutral-500 uppercase">
                Or connect via social platforms
              </p>
              <div className="flex flex-wrap justify-center items-center gap-5 sm:gap-7">
                {socialData.github && <SocialLink platform="github" href={socialData.github} label="GitHub" />}
                {socialData.linkedin && <SocialLink platform="linkedin" href={socialData.linkedin} label="LinkedIn" />}
                {socialData.leetcode && <SocialLink platform="leetcode" href={socialData.leetcode} label="LeetCode" />}
                {socialData.resume && <SocialLink platform="resume" href={socialData.resume} label="Resume" />}
                {socialData.email && <SocialLink platform="email" href={socialData.email} label="Email" />}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
