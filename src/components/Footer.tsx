import React from 'react';
import { motion } from 'framer-motion';
import { Mail } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CONTACTO, FacebookIcon, GithubIcon, InstagramIcon, LinkedinIcon, WhatsappIcon } from './SocialIcons';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  const socialLinks = [
    {
      name: 'Email',
      url: `mailto:${CONTACTO.email}`,
      icon: <Mail className="h-5 w-5" strokeWidth={2} />
    },
    {
      name: 'GitHub',
      url: CONTACTO.github, 
      icon: <GithubIcon className="h-5 w-5" /> 
    },
    { 
      name: 'Instagram', 
      url: CONTACTO.instagram, 
      icon: <InstagramIcon className="h-5 w-5" /> 
    },
    { 
      name: 'LinkedIn', 
      url: CONTACTO.linkedin, 
      icon: <LinkedinIcon className="h-5 w-5" /> 
    },
    { 
      name: 'WhatsApp', 
      url: CONTACTO.whatsapp, 
      icon: <WhatsappIcon className="h-5 w-5" /> 
    },
    { 
      name: 'Facebook', 
      url: CONTACTO.facebook, 
      icon: <FacebookIcon className="h-5 w-5" /> 
    },
  ];

  return (
    <footer
      className="border-t border-white/[0.06] bg-black px-6 py-16 text-center md:px-12"
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center">
        
        {/* Social Icons Row */}
        <div className="mb-10 flex gap-4">
          {socialLinks.map((link) => {
            const isEmail = link.url.startsWith('mailto:');
            return (
              <motion.a
                key={link.name}
                href={link.url}
                target={isEmail ? undefined : '_blank'}
                rel={isEmail ? undefined : 'noopener noreferrer'}
                whileHover={{ scale: 1.15, y: -2 }}
                className="p-2 text-neutral-400 transition-colors hover:text-white"
                aria-label={link.name}
              >
                {link.icon}
              </motion.a>
            );
          })}
        </div>

        {/* Text and Copyright */}
        <div className="space-y-2 text-center text-xs tracking-wider text-neutral-500 md:text-sm">
          <p className="font-semibold text-neutral-400">
            {t.footer.tagline1}
          </p>
          <p className="font-light">
            {t.footer.tagline2}
          </p>
          <p className="mt-6 text-[10px] text-neutral-600 uppercase">
            {t.footer.copyright}
          </p>
        </div>


        
      </div>
    </footer>
  );
};
