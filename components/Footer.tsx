"use client"

import Link from "next/link"
import { FaInstagram, FaFacebook } from "react-icons/fa"
import { useLanguage } from "@/components/LanguageProvider"

export default function Footer() {
  const { t, language } = useLanguage()
  return (
    <footer className="gi-footer">
      <div className="gi-footer-inner">
        <div><strong>{t("brand.name")}</strong><small>{t("footer.rights")}</small></div>
        <nav aria-label={t("footer.organization")}>
          <Link href="/about">{t("nav.about")}</Link>
          <Link href="/editorial-magazine">{t("nav.editorialMagazine")}</Link>
          <Link href="/chefs">{t("nav.chefs")}</Link>
          <Link href="/membership-fee">{language === "ru" ? "Членский взнос" : "Membership fee"}</Link>
          <Link href="/shop">{t("nav.shop")}</Link>
        </nav>
        <div className="gi-footer-social">
          <Link href="https://www.instagram.com/gastronomist_international?igsh=Nnl4azVuMGM1dm9q&utm_source=qr" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram /></Link>
          <Link href="https://www.facebook.com/share/14JXNNtLziy/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><FaFacebook /></Link>
        </div>
      </div>
    </footer>
  )
}
