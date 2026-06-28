export default function MenuHero() {
  return (
    <div className="relative h-[42vh] md:h-[48vh] min-h-[320px] w-full overflow-hidden">
      {/* Imagen de fondo */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1600&auto=format&fit=crop')",
        }}
      />
      {/* Overlay degradado: marrón oscuro abajo, verde bosque traslúcido arriba */}
      <div className="absolute inset-0 bg-gradient-to-t from-coffee-dark/90 via-forest/50 to-forest/20" />

      <div className="relative h-full flex flex-col items-center justify-center text-center px-6">
        <span className="text-mint-light font-semibold text-sm tracking-wide uppercase mb-2">
          Bienvenido
        </span>
        <h1 className="text-white font-extrabold text-4xl md:text-6xl tracking-tight drop-shadow-sm">
          Nuestro Menú
        </h1>
        <p className="text-white/80 mt-3 max-w-md text-sm md:text-base">
          Desayuno, almuerzo, cena y mucho más. Buscá lo que tenés ganas de
          comer.
        </p>
      </div>
    </div>
  );
}
