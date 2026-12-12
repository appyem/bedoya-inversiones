import Link from "next/link";
import { MessageCircle, Music2, Mail, Heart } from "lucide-react";

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-bedoya-gold-light/10 bg-bedoya-navy text-bedoya-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          
          {/* Marca */}
          <div className="md:col-span-2">
            <h3 className="text-2xl font-extrabold tracking-tight text-white">
              APPY<span className="text-bedoya-gold-light">GO</span>
            </h3>
            <p className="mt-2 text-sm font-medium text-bedoya-gold-light">
              Tu tienda virtual
            </p>
            <p className="mt-3 text-sm text-bedoya-white/70">
              Encuentra tus plataformas favoritas de streaming, IA, juegos, educación y herramientas digitales en un solo lugar.
            </p>
            <p className="mt-4 text-xs text-bedoya-white/50">
              Una marca de <span className="font-semibold text-bedoya-gold-light">Inversiones Bedoya</span>
            </p>
          </div>

          {/* Enlaces rápidos */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-bedoya-gold-light">
              Categorías
            </h4>
            <ul className="mt-4 space-y-2 text-sm text-bedoya-white/70">
              
              <li>
                <a 
                  href="https://tiktok.com/@Inversiones Bedoya"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 transition hover:text-bedoya-gold-light"
                >
                  <Music2 className="h-4 w-4 text-bedoya-gold-light" />
                  @Inversiones Bedoya
                </a>
              </li>
              <li>
                <a 
                  href="mailto:hola@Inversiones Bedoya.com.co"
                  className="flex items-center gap-2 transition hover:text-bedoya-gold-light"
                >
                  <Mail className="h-4 w-4 text-bedoya-gold-light" />
                  hola@Inversiones Bedoya.com.co
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-bedoya-gold-light/10 pt-6 text-center text-xs text-bedoya-white/50">
          <p>
            © {currentYear} Inversiones Bedoya. Todos los derechos reservados. Hecho con{" "}
            <Heart className="inline h-3 w-3 text-bedoya-gold-light" /> en Colombia.
          </p>
        </div>
      </div>
    </footer>
  );
}
