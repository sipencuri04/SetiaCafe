
import { Home, List } from 'lucide-react';
import Link from 'next/link';

export function BottomNav() {
    return (
        <div className="fixed bottom-0 z-50 w-full h-16 bg-white/95 backdrop-blur-md rounded-t-3xl shadow-[0_-5px_10px_rgba(0,0,0,0.05)] flex justify-around items-center border-t border-gray-100 max-w-[480px] left-1/2 -translate-x-1/2">
            <Link href="/" className="flex flex-col items-center gap-1 text-emerald-600 hover:scale-110 active:scale-95 transition-transform w-16">
                <div className="p-1.5 bg-emerald-50 rounded-full shadow-sm">
                    <Home size={22} />
                </div>
                <span className="text-[10px] font-bold">Home</span>
            </Link>
            <Link href="#menu" className="flex flex-col items-center gap-1 text-gray-400 hover:text-emerald-500 hover:scale-110 active:scale-95 transition-all duration-300 w-16">
                <List size={22} className="mb-0.5" />
                <span className="text-[10px] font-medium">Menu</span>
            </Link>
        </div>
    );
}
