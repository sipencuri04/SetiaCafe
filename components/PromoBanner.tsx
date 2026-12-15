
import Image from "next/image";

export function PromoBanner() {
    return (
        <div className="relative w-full h-[180px] rounded-3xl overflow-hidden shadow-lg shadow-emerald-900/10">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 flex flex-col justify-end p-5">
                <h2 className="text-white text-2xl font-bold font-serif mb-1 drop-shadow-md tracking-tight">
                    Weekend Brunch
                </h2>
                <p className="text-white/90 text-sm font-medium">Get 20% off all coffee until noon!</p>
            </div>
            <Image
                src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=800"
                alt="Promo Banner"
                fill
                className="object-cover transition-transform hover:scale-105 duration-700"
                sizes="(max-width: 768px) 100vw, 800px"
                priority
            />
        </div>
    );
}
